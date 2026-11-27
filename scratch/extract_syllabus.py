import pypdf, sys
path = r'C:\Users\ujjwa\.gemini\antigravity\brain\445b47ac-5f65-43a5-af09-b82cd5e53ee2\.user_uploaded\media_1795739450261_b8264229.pdf'
r = pypdf.PdfReader(path)
for i, p in enumerate(r.pages):
    print(f'--- PAGE {i+1} ---')
    print(p.extract_text())
