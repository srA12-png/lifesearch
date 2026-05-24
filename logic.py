from flask import Flask, jsonify, request, send_from_directory
from data import dummy_requests, dummy_blood_banks, dummy_available_donors, dummy_inventory
import os

app = Flask(__name__, static_folder='.', static_url_path='')

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/api/requests', methods=['GET'])
def get_requests():
    return jsonify(dummy_requests)

@app.route('/api/blood_banks', methods=['GET'])
def get_blood_banks():
    return jsonify(dummy_blood_banks)

@app.route('/api/inventory', methods=['GET'])
def get_inventory():
    return jsonify(dummy_inventory)

@app.route('/api/donors', methods=['GET'])
def get_donors():
    blood_group = request.args.get('bloodGroup')
    if blood_group:
        filtered_donors = [d for d in dummy_available_donors if d['bloodGroup'] == blood_group]
        return jsonify(filtered_donors)
    return jsonify(dummy_available_donors)

if __name__ == '__main__':
    app.run(port=8000, debug=True)
