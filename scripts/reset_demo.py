"""Reset only local SQLite, explicitly opted in, preserving a timestamped backup."""
import argparse,shutil,os
from pathlib import Path
from datetime import datetime,timezone
p=argparse.ArgumentParser();p.add_argument('--confirm-local-demo-reset',action='store_true');args=p.parse_args()
if not args.confirm_local_demo_reset: p.error('Stop the server, then pass --confirm-local-demo-reset. A backup is preserved.')
url=os.getenv('DATABASE_URL','sqlite:///./symbionet.db')
if url!='sqlite:///./symbionet.db': raise SystemExit('Reset is restricted to the default local demo database.')
from backend.app.db import engine,Base,Session
from backend.app.seed import seed
if Path('symbionet.db').exists():
    import sqlite3
    dest=Path('tmp')/('symbionet-backup-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')+'.db');dest.parent.mkdir(exist_ok=True)
    with sqlite3.connect('symbionet.db') as src,sqlite3.connect(dest) as backup: src.backup(backup)
    print('Backup:',dest)
Base.metadata.drop_all(engine);Base.metadata.create_all(engine)
with Session() as db: seed(db)
print('Demo reset. Existing migration version is retained.')
