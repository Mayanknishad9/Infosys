"""Self-check: python -m unittest discover -s scripts"""
import unittest

from fastapi_server import calculate_fraud_probability
from train_randomforest_model import extract_features


def txn(**over):
    row = {
        'Transaction_ID': '1', 'Customer_ID': 'Tashkent', 'Transaction_Amount': '100',
        'Card_Type': 'UzCard', 'Time_Sync': '10:00:00', 'Authentication_Method': '2FA',
        'isFraud': 'No', 'Velocity': 7.0, 'Distance': 250.0,
    }
    row.update(over)
    return row


class PipelineTest(unittest.TestCase):
    def test_features_come_from_the_csv_columns(self):
        f = extract_features([txn()])[0]
        self.assertEqual((f['velocity'], f['distance_from_prev'], f['card_type']), (7.0, 250.0, 1))

    def test_only_weak_authentication_is_risky(self):
        self.assertEqual(extract_features([txn()])[0]['auth_risk'], 0)
        self.assertEqual(extract_features([txn(Authentication_Method='Password')])[0]['auth_risk'], 1)

    def test_risk_categories(self):
        self.assertEqual(calculate_fraud_probability({})['risk_category'], 'Low')
        high = {'amount': 5000, 'velocity': 10, 'distance_from_prev': 1000, 'auth_risk': 1}
        self.assertEqual(calculate_fraud_probability(high)['recommended_action'], 'Block')


if __name__ == '__main__':
    unittest.main()
