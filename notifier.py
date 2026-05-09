import os
import requests
from dotenv import load_dotenv

load_dotenv()

DISCORD_WEBHOOK_URL = os.getenv("DISCORD_WEBHOOK_URL")

def send_discord_alert(lead_data):
    if not DISCORD_WEBHOOK_URL:
        print("DISCORD_WEBHOOK_URL not set. Skipping notification.")
        return

    # Color coding based on tier
    color = 0x00FF00 # Default Green
    tier = lead_data.get('tier', 'Unknown')
    
    if tier == 'Greenfield':
        color = 0x00FF00 # Green
    elif tier == 'Takeover':
        color = 0xFFA500 # Orange
    elif tier == 'Hard Takeover':
        color = 0xFF0000 # Red

    address = lead_data.get('address', 'Unknown Address')
    
    # URL encode the address for Google Maps
    import urllib.parse
    map_query = urllib.parse.quote(address)
    map_link = f"https://www.google.com/maps/search/?api=1&query={map_query}"

    embed = {
        "title": f"🚨 New Lead: {lead_data.get('business_name', 'Unknown Business')} 🚨",
        "color": color,
        "fields": [
            {
                "name": "Score",
                "value": str(lead_data.get('score', 'N/A')),
                "inline": True
            },
            {
                "name": "Tier",
                "value": tier,
                "inline": True
            },
            {
                "name": "Source",
                "value": lead_data.get('source', 'Unknown'),
                "inline": True
            },
            {
                "name": "Address",
                "value": f"[{address}]({map_link})",
                "inline": False
            },
            {
                "name": "Principal Name",
                "value": lead_data.get('principal_name', 'N/A') or 'N/A',
                "inline": True
            },
            {
                "name": "Contractor Phone",
                "value": lead_data.get('contractor_phone', 'N/A') or 'N/A',
                "inline": True
            },
            {
                "name": "Permit Type",
                "value": lead_data.get('permit_type', 'N/A') or 'N/A',
                "inline": False
            }
        ],
        "footer": {
            "text": "NC Merchant Leads System"
        }
    }

    payload = {
        "embeds": [embed]
    }

    try:
        response = requests.post(DISCORD_WEBHOOK_URL, json=payload)
        response.raise_for_status()
        print(f"Successfully sent Discord alert for {lead_data.get('business_name')}")
    except Exception as e:
        print(f"Failed to send Discord alert: {e}")

if __name__ == "__main__":
    # Test notification (Commented out to prevent dummy leads)
    # test_lead = {
    #     'business_name': 'Test Cafe',
    #     'score': 10,
    #     'tier': 'Greenfield',
    #     'source': 'Wake County',
    #     'address': '123 Main St, Raleigh, NC 27601',
    #     'principal_name': 'John Doe',
    #     'contractor_phone': '919-555-1234',
    #     'permit_type': 'Commercial Interior'
    # }
    # send_discord_alert(test_lead)
    pass

