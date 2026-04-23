"""
Pytest configuration and shared fixtures
"""
import pytest
import os

# Set environment variable for tests
os.environ.setdefault('REACT_APP_BACKEND_URL', 'https://baby-growth-hub-1.preview.emergentagent.com')
