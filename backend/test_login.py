import requests
import json

def test_login(email, password):
    url = "http://localhost:8000/auth/login"
    payload = {
        "email": email,
        "password": password
    }
    headers = {
        "Content-Type": "application/json"
    }
    try:
        response = requests.post(url, data=json.dumps(payload), headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Testing admin login:")
    test_login("admin@fasaldoctor.com", "admin123")
    
    # Testing other users (user needs to provide password, but I can check if it fails with 'admin123' if they used that)
    # The user didn't specify the password they used for bhudev or raja.
