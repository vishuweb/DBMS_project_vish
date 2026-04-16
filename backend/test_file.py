import sys
import os
import json

path = sys.argv[1]
print("Received path:", path)
print("Exists?", os.path.exists(path))
try:
    with open(path, 'rb') as f:
        print("Opened successfully")
except Exception as e:
    print(json.dumps({"error": f"Failed to read PDF: {e}"}))
