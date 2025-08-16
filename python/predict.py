import pandas as pd
import numpy as np
from tensorflow.keras.models import load_model
import joblib
import json
import os

def load_model_and_scaler(model_path, scaler_path):
    """Load the trained model and scaler."""
    model = load_model(model_path)
    scaler = joblib.load(scaler_path)
    return model, scaler

def prepare_data(data, time_steps=24):
    """Prepare data for prediction."""
    # Group by component and parameter
    sequences = {}
    
    for (component, parameter), group in data.groupby(['Component', 'Parameter']):
        # Sort by timestamp
        group = group.sort_values('timestamp')
        
        # Get the last time_steps values
        values = group['Value'].values[-time_steps:]
        
        # If we don't have enough values, pad with the first value
        if len(values) < time_steps:
            padding = np.full(time_steps - len(values), values[0])
            values = np.concatenate([padding, values])
        
        sequences[(component, parameter)] = values
    
    return sequences

def predict_future_values(model, scaler, sequences, days_ahead=30):
    """Predict future values for each component-parameter pair."""
    predictions = []
    
    for (component, parameter), sequence in sequences.items():
        # Scale the sequence
        sequence_scaled = scaler.transform(sequence.reshape(-1, 1)).flatten()
        
        # Reshape for LSTM [samples, time steps, features]
        sequence_scaled = sequence_scaled.reshape(1, len(sequence_scaled), 1)
        
        # Current sequence
        current_sequence = sequence_scaled.copy()
        
        # Predict for each day ahead
        future_values = []
        
        for day in range(days_ahead):
            # Predict next value
            next_value_scaled = model.predict(current_sequence)[0][0]
            
            # Inverse transform to get the actual value
            next_value = scaler.inverse_transform([[next_value_scaled]])[0][0]
            
            # Add to future values
            future_values.append({
                'component': component,
                'parameter': parameter,
                'value': float(next_value),
                'day': day + 1
            })
            
            # Update sequence for next prediction
            current_sequence = np.roll(current_sequence, -1, axis=1)
            current_sequence[0, -1, 0] = next_value_scaled
        
        predictions.extend(future_values)
    
    return predictions

def calculate_failure_probability(predictions, thresholds):
    """Calculate failure probability based on predictions and thresholds."""
    component_failures = {}
    
    for prediction in predictions:
        component = prediction['component']
        parameter = prediction['parameter']
        value = prediction['value']
        day = prediction['day']
        
        # Find threshold for this component-parameter
        threshold = next(
            (t for t in thresholds if t['component'] == component and t['parameter'] == parameter),
            None
        )
        
        if threshold:
            # Check if value is outside threshold limits
            if value < threshold['lower_limit'] or value > threshold['upper_limit']:
                # Convert failure probability string to numeric value
                prob_weight = {
                    'High': 0.05,
                    'Medium': 0.03,
                    'Low': 0.01
                }.get(threshold['failure_probability'], 0.01)
                
                # Calculate days until failure
                if component not in component_failures or day < component_failures[component]['days']:
                    component_failures[component] = {
                        'days': day,
                        'probability': 0.1 * prob_weight * (1 + day / 10)
                    }
    
    # Calculate overall failure probability
    if component_failures:
        # Use the component with the earliest failure
        earliest_failure = min(component_failures.values(), key=lambda x: x['days'])
        days_to_failure = earliest_failure['days']
        
        # Higher probability if failure is predicted soon
        failure_probability = min(0.3 + (30 - days_to_failure) / 30, 1.0)
    else:
        days_to_failure = None
        failure_probability = 0.1  # Base probability
    
    return {
        'failure_probability': failure_probability,
        'days_to_failure': days_to_failure,
        'component_failures': [
            {
                'component': component,
                'days_to_failure': data['days'],
                'probability': data['probability']
            }
            for component, data in component_failures.items()
        ]
    }

def run_prediction(config):
    """Run prediction with the given configuration."""
    # Load model and scaler
    model, scaler = load_model_and_scaler(config['model_path'], config['scaler_path'])
    
    # Load data
    data = pd.read_csv(config['data_path'])
    data['timestamp'] = pd.to_datetime(data['Time'])
    
    # Load thresholds
    thresholds = pd.read_csv(config['thresholds_path'])
    thresholds = thresholds.to_dict('records')
    
    # Prepare data
    sequences = prepare_data(data, config['time_steps'])
    
    # Predict future values
    predictions = predict_future_values(
        model, scaler, sequences, config['days_ahead']
    )
    
    # Calculate failure probability
    failure_analysis = calculate_failure_probability(predictions, thresholds)
    
    # Combine results
    results = {
        'predictions': predictions,
        'failure_probability': failure_analysis['failure_probability'],
        'days_to_failure': failure_analysis['days_to_failure'],
        'component_failures': failure_analysis['component_failures']
    }
    
    # Save results
    with open(config['output_path'], 'w') as f:
        json.dump(results, f)
    
    return results

if __name__ == "__main__":
    # Example configuration
    config = {
        'model_path': 'models/model.h5',
        'scaler_path': 'models/scaler.pkl',
        'data_path': 'data/component_data.csv',
        'thresholds_path': 'data/thresholds.csv',
        'output_path': 'results/prediction_results.json',
        'time_steps': 24,
        'days_ahead': 365
    }
    
    # Create output directory if it doesn't exist
      24,
        'days_ahead': 365
    }
    
    # Create output directory if it doesn't exist
    os.makedirs(os.path.dirname(config['output_path']), exist_ok=True)
    
    # Run prediction
    results = run_prediction(config)
    print(f"Prediction completed: {results}")
