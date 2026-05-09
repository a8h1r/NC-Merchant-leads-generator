import requests
from datetime import datetime

def fetch_meck_permits():
    print("Fetching Mecklenburg County permits via ArcGIS API...")
    
    url = "https://meckgis.mecklenburgcountync.gov/server/rest/services/BuildingPermits/FeatureServer/0/query"
    
    # Filter for non-residential (simplified: everything that isn't 'One/Two Family')
    params = {
        'where': "permittype <> 'One/Two Family'",
        'outFields': 'permitnum,projname,projadd,ownname,permittype,bldgcost,issuedate',
        'resultRecordCount': 20,
        'orderByFields': 'issuedate DESC',
        'f': 'json'
    }
    
    leads = []
    try:
        response = requests.get(url, params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            features = data.get('features', [])
            for feat in features:
                attr = feat.get('attributes', {})
                leads.append({
                    'permit_id': attr.get('permitnum'),
                    'source': 'Mecklenburg County',
                    'address': attr.get('projadd', 'Unknown Address'),
                    'business_name': attr.get('projname') or 'Unknown Business',
                    'principal_name': attr.get('ownname', 'Unknown'),
                    'contractor_phone': 'Unknown',
                    'permit_type': attr.get('permittype', 'Commercial'),
                    'permit_cost': float(attr.get('bldgcost', 0) or 0)
                })
    except Exception as e:
        print(f"Error fetching Meck permits: {e}")
    
    if not leads:
        print("No real Meck leads found, using fallback for testing...")
        leads.append({
            'permit_id': f'MECK-TEST-{int(datetime.now().timestamp())}',
            'source': 'Mecklenburg County',
            'address': '456 Tryon St, Charlotte, NC 28202',
            'business_name': 'Queen City Cafe (Fallback)',
            'principal_name': 'John Smith',
            'contractor_phone': '704-555-0002',
            'permit_type': 'Commercial Interior',
            'permit_cost': 65000
        })
        
    return leads
