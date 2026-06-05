import pandas as pd

df = pd.read_csv('../data/scouting_profiles.csv')

print("=== player_type values ===")
print(df['player_type'].value_counts(dropna=False))
print()

print("=== bowling_category values ===")
print(df['bowling_category'].value_counts(dropna=False))
print()

print("=== bowling_specialty values ===")
print(df['bowling_specialty'].value_counts(dropna=False))
print()

# Check specifically for leg spinners
print("=== Players with 'leg' anywhere in bowling columns ===")
mask = (
    df['bowling_category'].str.contains('leg|wrist|spin', case=False, na=False) |
    df['bowling_specialty'].str.contains('leg|wrist|spin', case=False, na=False)
)
leggy = df[mask]
print(f"Found {len(leggy)} players")
print(f"Overseas leg spinners: {len(leggy[leggy['nationality']=='Overseas'])}")
print(f"Sample:")
print(leggy[leggy['nationality']=='Overseas'][['player','bowling_category','bowling_specialty','player_type','scouting_score']].head(15).to_string())
print()

# Check how many bowlers have empty bowling columns
bowlers = df[df['player_type'] == 'Bowler']
print(f"=== Players typed as 'Bowler': {len(bowlers)} ===")
print(f"  bowling_category null: {bowlers['bowling_category'].isna().sum()}")
print(f"  bowling_specialty null: {bowlers['bowling_specialty'].isna().sum()}")
print()

# Check NaN counts across key filter columns
print("=== NaN counts across filter columns ===")
for col in ['player_type', 'batting_role', 'batting_hand', 'bowling_category', 'bowling_specialty', 'nationality']:
    print(f"  {col}: {df[col].isna().sum()} null out of {len(df)}")
