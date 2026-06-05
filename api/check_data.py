import pandas as pd

df = pd.read_csv('../data/scouting_profiles.csv')

print('=== All nationality values ===')
print(df['nationality'].value_counts())
print()

print('=== Indian players by source_league ===')
indian = df[df['nationality']=='Indian']
print(f'Total Indian: {len(indian)}')
print(indian['source_league'].value_counts().head(15))
print()

print('=== Indian players with null price ===')
print(f'Null price: {indian["price_cr"].isna().sum()} out of {len(indian)}')
print()

print('=== Sample Indian players with non-IPL source_league ===')
non_ipl = indian[indian['source_league'] != 'IPL']
if len(non_ipl) > 0:
    print(non_ipl[['player','source_league','price_cr','status','scouting_score']].head(10).to_string())
