from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

if __name__ == "__main__":
    try:
        password = "admin123"
        hashed = get_password_hash(password)
        print(f"Hashed: {hashed}")
        valid = verify_password(password, hashed)
        print(f"Valid: {valid}")
    except Exception as e:
        print(f"Error: {e}")
