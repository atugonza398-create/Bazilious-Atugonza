from flask import Flask, render_template, send_from_directory
import os

app = Flask(__name__, static_folder='public', template_folder='public')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/chat')
def chat():
    return render_template('chat.html')

@app.route('/calls')
def calls():
    return render_template('calls.html')

@app.route('/admin')
def admin():
    return render_template('admin.html')

@app.route('/personalization')
def personalization():
    return render_template('personalization.html')

@app.route('/api/health')
def health():
    return {"status": "ok", "message": "Python Flask Server is ready"}

if __name__ == '__main__':
    # In a real environment, you'd run this on port 3000
    app.run(host='0.0.0.0', port=3000, debug=True)
