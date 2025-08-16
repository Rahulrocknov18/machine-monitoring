import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
import joblib
import json
import os

def load_data(file_path):
    """Load and preprocess data from CSV file."""
    df = pd.read_csv(file_path)
    
    # Convert timestamp to datetime
    df['timestamp'] = pd.to_datetime(df['Time'])
    
    # Sort by timestamp
    df = df.sort_values('timestamp')
    
    # Create features and target
    features = []
    targets = []
    
    # Group by component and parameter
    for (component, parameter), group in df.groupby(['Component', 'Parameter']):
        values = group['Value'].values
        
        # Create sequences for LSTM
        for i in range(len(values) - 24):
            features.append(values[i:i+24])
            targets.append(values[i+24])
    
    return np.array(features), np.array(targets)

def build_model(input_shape, dropout_rate=0.2, lstm_layers=2):
    """Build LSTM model."""
    model = Sequential()
    
    # First LSTM layer
    model.add(LSTM(50, return_sequences=lstm_layers > 1, input_shape=input_shape))
    model.add(Dropout(dropout_rate))
    
    # Additional LSTM layers
    for i in range(lstm_layers - 1):
        return_sequences = i < lstm_layers - 2
        model.add(LSTM(50, return_sequences=return_sequences))
        model.add(Dropout(dropout_rate))
    
    # Output layer
    model.add(Dense(1))
    
    model.compile(optimizer='adam', loss='mse')
    
    return model

def train_model(config):
    """Train the model with the given configuration."""
    # Load data
    features, targets = load_data(config['data_path'])
    
    # Scale data
    scaler = MinMaxScaler()
    features_scaled = np.array([scaler.fit_transform(seq.reshape(-1, 1)).flatten() for seq in features])
    targets_scaled = scaler.fit_transform(targets.reshape(-1, 1)).flatten()
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        features_scaled, targets_scaled, test_size=0.2, random_state=42
    )
    
    # Reshape for LSTM [samples, time steps, features]
    X_train = X_train.reshape(X_train.shape[0], X_train.shape[1], 1)
    X_test = X_test.reshape(X_test.shape[0], X_test.shape[1], 1)
    
    # Build model
    model = build_model(
        input_shape=(X_train.shape[1], 1),
        dropout_rate=config['dropout_rate'],
        lstm_layers=config['lstm_layers']
    )
    
    # Train model
    model.fit(
        X_train, y_train,
        epochs=config['epochs'],
        batch_size=config['batch_size'],
        validation_data=(X_test, y_test),
        verbose=1
    )
    
    # Save model and scaler
    model.save(os.path.join(config['output_dir'], 'model.h5'))
    joblib.dump(scaler, os.path.join(config['output_dir'], 'scaler.pkl'))
    
    # Calculate model weights for frontend
    weights = []
    biases = []
    
    for layer in model.layers:
        if hasattr(layer, 'get_weights'):
            layer_weights = layer.get_weights()
            if len(layer_weights) > 0:
                weights.append(layer_weights[0].tolist())
                biases.append(layer_weights[1].tolist())
    
    # Save weights and biases for frontend
    with open(os.path.join(config['output_dir'], 'model_data.json'), 'w') as f:
        json.dump({
            'weights': weights,
            'biases': biases
        }, f)
    
    return {
        'model_path': os.path.join(config['output_dir'], 'model.h5'),
        'scaler_path': os.path.join(config['output_dir'], 'scaler.pkl'),
        'model_data_path': os.path.join(config['output_dir'], 'model_data.json')
    }

if __name__ == "__main__":
    # Example configuration
    config = {
        'data_path': 'data/component_data.csv',
        'output_dir': 'models',
        'lstm_layers': 2,
        'dropout_rate': 0.2,
        'epochs': 50,
        'batch_size': 32
    }
    
    # Create output directory if it doesn't exist
    os.makedirs(config['output_dir'], exist_ok=True)
    
    # Train model
    result = train_model(config)
    print(f"Model trained and saved: {result}")
