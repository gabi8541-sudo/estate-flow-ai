"""
Run this script once to create a sample leads spreadsheet for testing.
Usage: python sample/create_sample.py
"""

import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pandas as pd

rows = [
    # Qualified leads
    {
        "Business Name": "Mike's Auto Repair",
        "Category":      "Auto Repair",
        "Services":      "Oil changes, Brake service, Engine diagnostics, Tire rotation",
        "Contact Name":  "Mike Johnson",
        "Email":         "mike@mikesautorepair.com",
        "Phone":         "(555) 201-4321",
        "Address":       "Tampa, FL",
        "Website":       "",
        "Notes":         "Family-owned shop, 15 years in the area",
    },
    {
        "Business Name": "Sunny Blooms Florist",
        "Category":      "Florist",
        "Services":      "Wedding arrangements, Funeral flowers, Same-day delivery, Custom bouquets",
        "Contact Name":  "Sarah Chen",
        "Email":         "sarah@sunnybloomsflorist.com",
        "Phone":         "(555) 876-5432",
        "Address":       "Austin, TX",
        "Website":       "",
        "Notes":         "",
    },
    {
        "Business Name": "Peak Performance Gym",
        "Category":      "Fitness & Gym",
        "Services":      "Personal training, Group classes, Nutrition coaching, Membership plans",
        "Contact Name":  "Carlos Rivera",
        "Email":         "carlos@peakperformancegym.com",
        "Phone":         "(555) 333-9900",
        "Address":       "Phoenix, AZ",
        "Website":       "",
        "Notes":         "New gym opened 8 months ago",
    },
    {
        "Business Name": "Golden Gate Plumbing",
        "Category":      "Plumbing",
        "Services":      "Emergency repairs, Water heater installation, Drain cleaning, Pipe replacement",
        "Contact Name":  "Tom Williams",
        "Email":         "tom@goldengatepainting.com",
        "Phone":         "(555) 444-7788",
        "Address":       "San Francisco, CA",
        "Website":       "",
        "Notes":         "",
    },
    # Review-needed lead (sparse data)
    {
        "Business Name": "Dave's Place",
        "Category":      "Restaurant",
        "Services":      "",
        "Contact Name":  "Dave",
        "Email":         "dave@davesplace.com",
        "Phone":         "",
        "Address":       "",
        "Website":       "",
        "Notes":         "",
    },
    # Skip: invalid email
    {
        "Business Name": "Broken Email Co",
        "Category":      "Retail",
        "Services":      "General retail",
        "Contact Name":  "Jane",
        "Email":         "not-an-email",
        "Phone":         "",
        "Address":       "",
        "Website":       "",
        "Notes":         "",
    },
    # Skip: duplicate email
    {
        "Business Name": "Mike's Auto Repair (Duplicate)",
        "Category":      "Auto Repair",
        "Services":      "Oil changes",
        "Contact Name":  "Mike J",
        "Email":         "mike@mikesautorepair.com",
        "Phone":         "",
        "Address":       "",
        "Website":       "",
        "Notes":         "Duplicate entry",
    },
    # Skip: missing business name
    {
        "Business Name": "",
        "Category":      "Cleaning",
        "Services":      "House cleaning",
        "Contact Name":  "Anonymous",
        "Email":         "anon@cleaners.com",
        "Phone":         "",
        "Address":       "",
        "Website":       "",
        "Notes":         "",
    },
    # Skip: appears closed
    {
        "Business Name": "Old Town Bakery (Permanently Closed)",
        "Category":      "Bakery",
        "Services":      "Bread, pastries",
        "Contact Name":  "Lisa",
        "Email":         "lisa@oldtownbakery.com",
        "Phone":         "",
        "Address":       "Boston, MA",
        "Website":       "",
        "Notes":         "Permanently closed as of last year",
    },
]

out_path = os.path.join(os.path.dirname(__file__), "sample_leads.xlsx")
df = pd.DataFrame(rows)
df.to_excel(out_path, index=False)
print(f"Sample leads created: {out_path}")
print(f"Total rows: {len(df)}")
