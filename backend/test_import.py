import sys, os
sys.path.insert(0, os.path.abspath('../app'))
try:
    from database.repository import IncidentRepository
    print("Found repository")
except Exception as e:
    print(f"Error: {e}")
