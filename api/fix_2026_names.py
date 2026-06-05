"""
Map 2026 player names (full names like "Virat Kohli") to existing
abbreviated format ("V Kohli") in master_ipl.csv.
Run from api/ folder: python fix_2026_names.py
"""
import pandas as pd
import numpy as np
from collections import defaultdict

MASTER_PATH = '../data/master_ipl.csv'

print("Loading master_ipl.csv...")
df = pd.read_csv(MASTER_PATH, low_memory=False)

# Split into old data and 2026 data
old = df[df['season'] != 2026]
new = df[df['season'] == 2026]
print(f"Old data: {len(old)} rows | 2026 data: {len(new)} rows")

# Build lookup: last_name -> list of existing abbreviated names
existing_names = set()
for col in ['batsman', 'bowler']:
    existing_names.update(old[col].dropna().unique())
print(f"Existing unique player names: {len(existing_names)}")

# Index by last name (last word)
last_name_index = defaultdict(list)
for name in existing_names:
    parts = str(name).strip().split()
    if len(parts) >= 1:
        last = parts[-1].lower()
        last_name_index[last].append(name)

# Get all unique 2026 names
new_names = set()
for col in ['batsman', 'bowler']:
    new_names.update(new[col].dropna().unique())
print(f"2026 unique player names: {len(new_names)}")

# Build mapping
name_map = {}
unmatched = []

for full_name in sorted(new_names):
    parts = str(full_name).strip().split()
    if len(parts) < 2:
        # Single name — check exact match
        if full_name in existing_names:
            name_map[full_name] = full_name
        else:
            unmatched.append(full_name)
        continue
    
    last = parts[-1].lower()
    candidates = last_name_index.get(last, [])
    
    if len(candidates) == 1:
        # Unique last name match — confident mapping
        name_map[full_name] = candidates[0]
    elif len(candidates) > 1:
        # Multiple matches — use first initial to disambiguate
        first_initial = parts[0][0].upper()
        matches = [c for c in candidates if c.strip()[0].upper() == first_initial]
        if len(matches) == 1:
            name_map[full_name] = matches[0]
        elif len(matches) > 1:
            # Still ambiguous — pick the one with the closest first name
            # Try matching more initials
            best = None
            for c in matches:
                c_parts = c.strip().split()
                if len(c_parts) >= 2 and len(c_parts[0]) <= 3:
                    # Abbreviated format like "V Kohli" or "JJ Bumrah"
                    if c_parts[0][0].upper() == first_initial:
                        best = c
                        break
            name_map[full_name] = best or matches[0]
        else:
            # No initial match — might be a different player with same last name
            unmatched.append(full_name)
    else:
        # No last name match — new player not in old data
        # Check if the full name itself exists (some 2025 players use full names too)
        if full_name in existing_names:
            name_map[full_name] = full_name
        else:
            unmatched.append(full_name)

# Print mapping
print(f"\n=== MATCHED: {len(name_map)} players ===")
for full, abbr in sorted(name_map.items()):
    if full != abbr:
        print(f"  {full:30s} -> {abbr}")

print(f"\n=== UNMATCHED: {len(unmatched)} players (new to IPL or name mismatch) ===")
for name in sorted(unmatched):
    print(f"  {name}")

# Apply mapping to 2026 data
print(f"\nApplying name mapping to 2026 rows...")
changes = 0
for idx in new.index:
    for col in ['batsman', 'bowler', 'player_dismissed']:
        val = df.at[idx, col]
        if pd.notna(val) and val in name_map:
            df.at[idx, col] = name_map[val]
            if val != name_map[val]:
                changes += 1

print(f"Changed {changes} name occurrences")

# Save
df.to_csv(MASTER_PATH, index=False)
print(f"Saved to {MASTER_PATH}")

# Verify
print(f"\n=== Verification ===")
updated = df[df['season'] == 2026]
print(f"2026 sample batsmen after fix:")
print(list(updated['batsman'].unique()[:15]))
