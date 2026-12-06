import re, subprocess
def silences(wav, noise="-38dB", d=0.25):
    r = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=noise=%s:d=%s" % (noise, d), "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r)]
    tot = float(re.findall(r"Duration: (\d+):(\d+):([\d.]+)", r)[0][2]) + 60 * int(re.findall(r"Duration: (\d+):(\d+):([\d.]+)", r)[0][1])
    if len(en) < len(st): en.append(tot)
    return list(zip(st, en)), tot
def weight(t):
    letters = len(re.findall(r"[А-Яа-яЁё]", t)); pauses = len(re.findall(r"[.!?,]", t))
    return letters + 2.5 * pauses
def split(wav, texts):
    n = len(texts)
    sil, tot = silences(wav)
    # drop leading/trailing silences as boundaries
    lead = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    sil = [s for s in sil if s[0] > 0.05 and s[1] < tot - 0.05] if sil else []
    end = tot
    if n == 1: return [(lead, end)]
    speech = tot - lead
    w = [weight(t) for t in texts]; sw = sum(w)
    exp = [speech * x / sw for x in w]
    m = len(sil)
    if m < n - 1: return None
    mid = [(a + b) / 2 for a, b in sil]
    INF = 1e18
    # dp[k][j]: min cost with k-th boundary (k=1..n-1) at candidate j
    dp = [[INF] * m for _ in range(n)]; bk = [[-1] * m for _ in range(n)]
    for j in range(m): dp[1][j] = (mid[j] - lead - exp[0]) ** 2
    for k in range(2, n):
        for j in range(m):
            for i in range(j):
                if dp[k - 1][i] < INF:
                    c = dp[k - 1][i] + (mid[j] - mid[i] - exp[k - 1]) ** 2
                    if c < dp[k][j]: dp[k][j] = c; bk[k][j] = i
    best, bj = INF, -1
    for j in range(m):
        if dp[n - 1][j] < INF:
            c = dp[n - 1][j] + (end - mid[j] - exp[n - 1]) ** 2
            if c < best: best, bj = c, j
    if bj < 0: return None
    idx = [bj]
    for k in range(n - 1, 1, -1): idx.append(bk[k][idx[-1]])
    idx.reverse()
    segs = []; start = lead
    for j in idx:
        segs.append((start, sil[j][0])); start = sil[j][1]
    segs.append((start, end))
    return segs
