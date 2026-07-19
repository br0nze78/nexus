#!/usr/bin/env python
"""Script per aggiungere i servizi predefiniti al database"""

import sys
sys.path.insert(0, '.')

from src.config import settings
from src.models.service import Service, PREDEFINED_SERVICES
from sqlalchemy import create_engine
from sqlmodel import Session, select

def migrate():
    try:
        # Crea engine
        engine = create_engine(settings.database_url, echo=False)

        with Session(engine) as session:
            # Controlla se i servizi predefiniti esistono già
            existing = session.exec(select(Service).where(Service.user_id.is_(None))).all()

            if existing:
                print(f"ℹ️  Servizi predefiniti già esistenti ({len(existing)} trovati)")
                return True

            # Inserisci i servizi predefiniti
            for service_data in PREDEFINED_SERVICES:
                service = Service(**service_data)
                session.add(service)

            session.commit()
            print(f"✅ {len(PREDEFINED_SERVICES)} servizi predefiniti aggiunti con successo!")

            # Lista i servizi inseriti
            for service_data in PREDEFINED_SERVICES:
                print(f"  - {service_data['name']} (€{service_data['price']})")

    except Exception as e:
        print(f"❌ Errore: {e}")
        import traceback
        traceback.print_exc()
        return False

    return True

if __name__ == '__main__':
    success = migrate()
    sys.exit(0 if success else 1)
