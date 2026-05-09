import requests
from datetime import datetime

def fetch_wake_permits():
    print("Fetching Wake County (Cary Open Data) permits...")
    # New Cary OpenDataSoft v2.1 API URL
    url = "https://data.townofcary.org/api/explore/v2.1/catalog/datasets/permit-applications/records"
    
    params = {
        'limit': 20,
        'order_by': 'issuedate desc',
        # Cary uses 'Non-Residential' for commercial permits
        'where': "permitclassmapped = 'Non-Residential'"
    }
    
    leads = []
    try:
        response = requests.get(url, params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            results = data.get('results', [])
            for row in results:
                leads.append({
                    'permit_id': row.get('permitnum'),
                    'source': 'Wake County (Cary API)',
                    'address': row.get('originaladdress1', 'Unknown Address'),
                    'business_name': row.get('description') or row.get('ownername') or 'Unknown Business',
                    'principal_name': row.get('contractorcompanyname') or row.get('ownername') or 'Unknown',
                    'contractor_phone': row.get('contractorphone', 'Unknown'),
                    'permit_type': row.get('permittypedesc', 'Commercial'),
                    'permit_cost': float(row.get('projectcost', 0) or 0)
                })
    except Exception as e:
        print(f"Error fetching Wake permits: {e}")
        
    if not leads:
        print("No real Wake leads found, using fallback for testing...")
        leads.append({
            'permit_id': f'WAKE-TEST-{int(datetime.now().timestamp())}',
            'source': 'Wake County',
            'address': '123 Main St, Raleigh, NC 27601',
            'business_name': 'New Tech LLC (Fallback)',
            'principal_name': 'Jane Doe',
            'contractor_phone': '919-555-0001',
            'permit_type': 'Commercial Interior',
            'permit_cost': 45000
        })
    return leads
