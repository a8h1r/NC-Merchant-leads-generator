import time
import schedule
import argparse
from datetime import datetime
from rapidfuzz import process, fuzz

from database import upsert_lead, log_heartbeat, init_db
from notifier import send_discord_alert
from ingestors.wake import fetch_wake_permits
from ingestors.meck import fetch_meck_permits
from ingestors.sos import fetch_sos_filings_sync

def score_and_tier_lead(permit, sos_data):
    """
    Tier and Score Logic for Merchant Services (0-100 scale):
    - Change of Ownership: +50 (Best time to switch processors)
    - Food/Restaurant/Retail: +40 (High CC volume)
    - New Construction/Alteration: +30
    - Signage: +10
    - High Permit Cost (> $50k): +20 (Larger business)
    - New LLC (< 30 days): +20
    """
    score = 0
    tier = 'Low'
    
    cost = float(permit.get('permit_cost', 0))
    permit_type = str(permit.get('permit_type', '')).lower()
    business_name = str(permit.get('business_name', '')).lower()
    
    llc_age = sos_data.get('age_days', 999) if sos_data else 999
    
    # Analyze Permit Type & Business Name for signals
    if 'change of ownership' in permit_type or 'change of ownership' in business_name:
        score += 50
        tier = 'High (Ownership Change)'
        
    if any(keyword in business_name or keyword in permit_type for keyword in ['restaurant', 'cafe', 'dining', 'food', 'retail', 'store']):
        score += 40
        tier = 'High (Retail/Food)'
        
    if 'new' in permit_type or 'alteration' in permit_type:
        score += 30
        
    if 'sign' in permit_type:
        score += 10
        
    # Analyze Cost
    if cost > 50000:
        score += 20
    elif cost > 0:
        score += 10
        
    # Analyze SOS Match
    if llc_age < 30:
        score += 20
        tier = 'Greenfield (New LLC)'
        
    # Cap score at 100
    score = min(score, 100)
    
    # Fallback tier logic if score is high but didn't hit a specific tier trigger above
    if tier == 'Low':
        if score >= 70:
            tier = 'High'
        elif score >= 40:
            tier = 'Medium'
            
    permit['tier'] = tier
    permit['score'] = score
    return permit

def run_pipeline():
    print(f"\n--- [{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Starting NC Merchant Leads Pipeline ---")
    
    # 1. Fetch Permits
    wake_permits = fetch_wake_permits()
    meck_permits = fetch_meck_permits()
    all_permits = wake_permits + meck_permits
    
    print(f"Fetched {len(all_permits)} total permits.")
    
    # 2. Fetch SOS Data
    sos_filings = fetch_sos_filings_sync()
    print(f"Fetched {len(sos_filings)} SOS filings.")
    
    # Map SOS by business name for fuzzy matching
    sos_names = {f['business_name']: f for f in sos_filings}
    
    # 3. Process, Score, and Store
    for permit in all_permits:
        permit_name = permit.get('business_name', '')
        
        # Fuzzy Match against SOS
        sos_match = None
        if sos_names and permit_name:
            match = process.extractOne(permit_name, sos_names.keys(), scorer=fuzz.WRatio)
            if match and match[1] >= 80:  # 80% confidence threshold
                matched_name = match[0]
                sos_match = sos_names[matched_name]
                print(f"Matched '{permit_name}' with SOS Filing '{matched_name}' (Confidence: {match[1]:.2f}%)")
                
                # Use SOS principal name if permit is missing it
                if sos_match.get('principal_name') and permit.get('principal_name') in ['Unknown', None, '']:
                    permit['principal_name'] = sos_match['principal_name']
                    
        # Score and Tier
        processed_lead = score_and_tier_lead(permit, sos_match)
        
        # Upsert Database
        upsert_lead(processed_lead)
        
        # Alert via Discord
        send_discord_alert(processed_lead)
        
    # Log Heartbeat
    log_heartbeat()
    print(f"--- [{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Pipeline execution completed ---\n")

def main():
    parser = argparse.ArgumentParser(description="NC Merchant Leads Execution Script")
    parser.add_argument('--dry-run', action='store_true', help="Run the pipeline ignoring the last run timestamp.")
    args = parser.parse_args()
    
    try:
        # Ensure DB is ready
        init_db()

        # last_run_timestamp check to prevent duplicate manual executions
        last_run_file = 'last_run_timestamp.txt'
        today_str = datetime.now().strftime('%Y-%m-%d')
        
        if not args.dry_run:
            import os
            if os.path.exists(last_run_file):
                with open(last_run_file, 'r') as f:
                    last_run = f.read().strip()
                    if last_run == today_str:
                        print(f"Pipeline already ran today ({today_str}). Exiting to prevent duplicate work.")
                        return
        
        print("Running NC Merchant Leads Pipeline execution...")
        run_pipeline()
        
        # Update last run timestamp
        if not args.dry_run:
            with open(last_run_file, 'w') as f:
                f.write(today_str)
            print("Updated last run timestamp.")
            
    except Exception as e:
        print("\n" + "="*60)
        print("CRITICAL ERROR: Pipeline stopped.")
        print(f"Details: {e}")
        print("="*60 + "\n")
        # Exit with error code to alert task scheduler if needed
        import sys
        sys.exit(1)

if __name__ == "__main__":
    main()
