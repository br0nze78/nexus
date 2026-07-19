#!/usr/bin/env python
"""Script per aggiungere la colonna available_service_ids al database"""

import sys
sys.path.insert(0, '.')

from src.config import settings
from sqlalchemy import create_engine, text

def migrate():
    try:
        # Crea engine direttamente con il connection string dal .env
        engine = create_engine(
            settings.database_url,
            echo=False,
        )

        with engine.connect() as conn:
            # Aggiungi la colonna se non esiste
            conn.execute(text('''
                ALTER TABLE deceased
                ADD COLUMN IF NOT EXISTS available_service_ids JSON DEFAULT '[]'::json
            '''))
            conn.commit()
            print("✅ Colonna 'available_service_ids' aggiunta con successo!")
    except Exception as e:
        print(f"❌ Errore: {e}")
        import traceback
        traceback.print_exc()
        return False

    return True

if __name__ == '__main__':
    success = migrate()
    sys.exit(0 if success else 1)
