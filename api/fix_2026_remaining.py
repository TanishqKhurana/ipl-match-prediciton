"""
Fix remaining unmatched 2026 player names.
Run from api/: python fix_2026_remaining.py
"""
import pandas as pd

MASTER_PATH = '../data/master_ipl.csv'

# Manual mapping for the 29 unmatched players
# Format: '2026 name' -> 'existing name in old data'
MANUAL_FIXES = {
    'Rahul': 'KL Rahul',
    'Jaiswal': 'YBK Jaiswal',
    'Bishnoi': 'R Bishnoi',
    'Natarajan': 'T Natarajan',
    'Varun Chakaravarthy': 'Varun Chakaravarthy',
    'Ravindra Jadeka': 'RA Jadeja',  # typo in 2026 data
    'Nishant Sindhu': 'Nishant Sindhu',
    'Rasikh Salam Dar': 'Rasikh Salam',
    'Pathum Nissanka': 'P Nissanka',
    'Blessing Muzarabani': 'Blessing Muzarabani',
    'Ishan Kishan': 'Ishan Kishan',  # check if exists differently
}

print("Loading master_ipl.csv...")
df = pd.read_csv(MASTER_PATH, low_memory=False)
mask = df['season'] == 2026

# First check: which of these names actually exist in old data?
old = df[df['season'] != 2026]
old_names = set()
for col in ['batsman', 'bowler']:
    old_names.update(old[col].dropna().unique())

print(f"\nChecking which names need fixing...")
for new_name, target in MANUAL_FIXES.items():
    in_2026 = ((df.loc[mask, 'batsman'] == new_name) | (df.loc[mask, 'bowler'] == new_name)).sum()
    target_exists = target in old_names
    print(f"  '{new_name}' ({in_2026} rows in 2026) -> '{target}' (exists in old data: {target_exists})")

# Also find ALL remaining single-word names in 2026 that might be partial
print(f"\n=== Single-word names in 2026 data ===")
d26 = df[mask]
all_2026_names = set()
for col in ['batsman', 'bowler']:
    all_2026_names.update(d26[col].dropna().unique())

single_word = [n for n in sorted(all_2026_names) if len(str(n).split()) == 1 and str(n) != 'nan']
for name in single_word:
    count = ((d26['batsman'] == name) | (d26['bowler'] == name)).sum()
    # Try to find match in old data
    matches = [n for n in old_names if n.endswith(name) or name in n]
    print(f"  '{name}' ({count} rows) -> possible matches: {matches[:3]}")

# Apply fixes
print(f"\nApplying manual fixes...")
total = 0
for new_name, target in MANUAL_FIXES.items():
    if new_name == target:
        continue
    for col in ['batsman', 'bowler', 'player_dismissed']:
        fix_mask = mask & (df[col] == new_name)
        count = fix_mask.sum()
        if count > 0:
            df.loc[fix_mask, col] = target
            total += count
            print(f"  {col}: '{new_name}' -> '{target}' ({count} rows)")

# Fix single-word names that have clear matches
SINGLE_FIXES = {}
for name in single_word:
    matches = [n for n in old_names if n.endswith(' ' + name)]
    if len(matches) == 1:
        SINGLE_FIXES[name] = matches[0]

for new_name, target in SINGLE_FIXES.items():
    for col in ['batsman', 'bowler', 'player_dismissed']:
        fix_mask = mask & (df[col] == new_name)
        count = fix_mask.sum()
        if count > 0:
            df.loc[fix_mask, col] = target
            total += count
            print(f"  {col}: '{new_name}' -> '{target}' ({count} rows)")

print(f"\nTotal fixes: {total}")
df.to_csv(MASTER_PATH, index=False)
print(f"Saved to {MASTER_PATH}")

# Final check - any remaining single-word names?
d26 = df[df['season'] == 2026]
remaining = set()
for col in ['batsman', 'bowler']:
    for name in d26[col].dropna().unique():
        if len(str(name).split()) == 1 and str(name) != 'nan':
            remaining.add(name)
if remaining:
    print(f"\nRemaining single-word names: {remaining}")
else:
    print(f"\nNo single-word names remaining!")
