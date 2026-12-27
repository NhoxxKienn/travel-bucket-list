import re, unicodedata
def slug(n):
    n = unicodedata.normalize('NFD', re.sub('đ', 'd', n, flags=re.I))
    return re.sub(' +', '-', re.sub(r'[^A-Za-z0-9_ ]', '', n).lower())
def ids(l): return slug(l.split('|')[0]) + '-' + l.split('|')[1].lower()
def lists(s): return [re.search(r'const %s=`(.*?)`;' % k, s, re.S)[1].split('\n') for k in ('BEEN', 'TRIPS')]
