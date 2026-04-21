import os
import django
import sys

# Add the project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from apps.accounts.models import Account
from apps.leads.models import Lead

def seed():
    # 1. Create Sales User
    username = 'sales@crm'
    password = '123'
    if not Account.objects.filter(username=username).exists():
        user = Account.objects.create_user(
            username=username,
            email='sales@crm.com',
            password=password,
            role='sales'
        )
        print(f"User created: {username}")
    else:
        user = Account.objects.get(username=username)
        print(f"User {username} already exists")

    # 2. Create Dummy Leads
    leads_data = [
        {'name': 'John Doe', 'email': 'john@example.com', 'phone': '+91 1234567890', 'status': 'warm', 'stack': 'Full Stack'},
        {'name': 'Alice Smith', 'email': 'alice@example.com', 'phone': '+91 9876543210', 'status': 'not_contacted', 'stack': 'Data Science'},
        {'name': 'Bob Johnson', 'email': 'bob@example.com', 'phone': '+91 1122334455', 'status': 'attempted', 'stack': 'UI/UX'},
        {'name': 'Charlie Brown', 'email': 'charlie@example.com', 'phone': '+91 5566778899', 'status': 'cold', 'stack': 'DevOps'},
    ]

    for data in leads_data:
        Lead.objects.get_or_create(
            email=data['email'],
            defaults={
                'name': data['name'],
                'phone': data['phone'],
                'status': data['status'],
                'stack': data['stack'],
                'assigned_to': user
            }
        )
    print("Database seeded with sample leads!")

if __name__ == '__main__':
    seed()
