import os
import psycopg2
from psycopg2.extras import DictCursor
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

def get_connection():
    host = os.getenv("DB_HOST")
    port = os.getenv("DB_PORT", "5432")
    user = os.getenv("DB_USER", "postgres")
    password = os.getenv("DB_PASS")
    dbname = os.getenv("DB_NAME", "postgres")

    if not all([host, password]):
        print("\n" + "!"*60)
        print("DATABASE CONFIGURATION MISSING!")
        print("Ensure DB_HOST and DB_PASS are set in your .env file.")
        print("!"*60 + "\n")
        return None

    try:
        return psycopg2.connect(
            host=host,
            port=port,
            user=user,
            password=password,
            database=dbname,
            connect_timeout=10
        )
    except psycopg2.OperationalError as e:
        print("\n" + "!"*60)
        print("DATABASE CONNECTION FAILED!")
        print(f"Error: {e}")
        print("If connecting to Cloud Supabase, check your credentials and firewall.")
        print("!"*60 + "\n")
        raise e

def init_db():
    conn = get_connection()
    if not conn:
        return
    cur = conn.cursor()
    try:
        cur.execute("CREATE SCHEMA IF NOT EXISTS merchant;")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS public.leads (
                id SERIAL PRIMARY KEY,
                permit_id VARCHAR(255),
                source VARCHAR(50),
                address TEXT,
                business_name VARCHAR(255),
                principal_name VARCHAR(255),
                contractor_phone VARCHAR(50),
                permit_type VARCHAR(255),
                score INTEGER,
                tier VARCHAR(50),
                notes TEXT,
                heartbeat_timestamp TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(50) DEFAULT 'NEW',
                UNIQUE(permit_id, source)
            );
        """)
        conn.commit()
    except Exception as e:
        print(f"Error initializing database: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()

def upsert_lead(lead_data):
    """
    lead_data is a dictionary containing the lead details.
    """
    conn = get_connection()
    if not conn:
        return
    cur = conn.cursor()
    
    query = """
        INSERT INTO public.leads (
            permit_id, source, address, business_name, principal_name,
            contractor_phone, permit_type, score, tier, notes
        ) VALUES (
            %(permit_id)s, %(source)s, %(address)s, %(business_name)s, %(principal_name)s,
            %(contractor_phone)s, %(permit_type)s, %(score)s, %(tier)s, %(notes)s
        )
        ON CONFLICT (permit_id, source) DO UPDATE SET
            address = EXCLUDED.address,
            business_name = EXCLUDED.business_name,
            principal_name = EXCLUDED.principal_name,
            contractor_phone = EXCLUDED.contractor_phone,
            permit_type = EXCLUDED.permit_type,
            score = EXCLUDED.score,
            tier = EXCLUDED.tier,
            notes = EXCLUDED.notes;
    """
    
    keys = ['permit_id', 'source', 'address', 'business_name', 'principal_name', 
            'contractor_phone', 'permit_type', 'score', 'tier', 'notes']
    data = {k: lead_data.get(k) for k in keys}
    
    try:
        cur.execute(query, data)
        conn.commit()
    except Exception as e:
        print(f"Error upserting lead {data.get('permit_id')}: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()

def log_heartbeat():
    conn = get_connection()
    if not conn:
        return
    cur = conn.cursor()
    
    run_id = f"RUN-{datetime.now().strftime('%Y%m%d%H%M%S')}"
    
    query = """
        INSERT INTO public.leads (permit_id, source, heartbeat_timestamp)
        VALUES (%s, 'SYSTEM', NOW())
    """
    try:
        cur.execute(query, (run_id,))
        conn.commit()
        print(f"Heartbeat logged for run {run_id}")
    except Exception as e:
        print(f"Error logging heartbeat: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()

def get_leads_by_status(status=None):
    """
    Fetch leads from the database. If status is provided, filters by status.
    """
    conn = get_connection()
    if not conn:
        return []
    cur = conn.cursor(cursor_factory=DictCursor)
    try:
        if status:
            cur.execute("SELECT * FROM public.leads WHERE status = %s ORDER BY created_at DESC", (status,))
        else:
            cur.execute("SELECT * FROM public.leads ORDER BY created_at DESC")
        return cur.fetchall()
    except Exception as e:
        print(f"Error fetching leads: {e}")
        return []
    finally:
        cur.close()
        conn.close()

def update_lead_status(lead_id, new_status):
    """
    Update the status of a specific lead.
    """
    conn = get_connection()
    if not conn:
        return False
    cur = conn.cursor()
    try:
        cur.execute("UPDATE public.leads SET status = %s WHERE id = %s", (new_status, lead_id))
        conn.commit()
        return True
    except Exception as e:
        print(f"Error updating lead status: {e}")
        conn.rollback()
        return False
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized.")
