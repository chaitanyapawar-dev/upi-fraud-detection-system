import os
import numpy as np
import pandas as pd

def generate_mock_dataset():
    print("Generating mock credit card fraud dataset...")
    np.random.seed(42)
    n_samples = 10000
    
    # Time: elapsed seconds over 2 days
    time_col = np.random.randint(0, 172800, n_samples)
    
    # Amount: random transaction amounts
    amount_col = np.random.exponential(scale=100.0, size=n_samples) + 1.0
    
    # V1 to V28: standard normal distributions
    v_cols = {f"V{i}": np.random.normal(loc=0.0, scale=1.0, size=n_samples) for i in range(1, 29)}
    
    # Class: 0 for legitimate, 1 for fraud (0.5% fraud rate in mock dataset)
    class_col = np.random.choice([0, 1], size=n_samples, p=[0.995, 0.005])
    
    # Ensure at least a few fraud cases
    if class_col.sum() < 10:
        class_col[:15] = 1
        
    data = {
        "Time": time_col,
        **v_cols,
        "Amount": amount_col,
        "Class": class_col
    }
    
    df = pd.DataFrame(data)
    
    os.makedirs("data/raw", exist_ok=True)
    df.to_csv("data/raw/creditcard.csv", index=False)
    print(f"Mock dataset created with {len(df)} rows at backend/data/raw/creditcard.csv")

if __name__ == "__main__":
    generate_mock_dataset()
