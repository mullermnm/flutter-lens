"""Read-only, bounded issue research; no personal profiles or external writes."""
import datetime
import json
import os
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCES = json.loads((ROOT / "docs/research/issue-signals.json").read_text())
TOKEN = os.environ.get("GH_TOKEN", "")
def fetch(path):
    request = urllib.request.Request("https://api.github.com/" + path,
        headers={"Accept":"application/vnd.github+json","User-Agent":"flutter-lens-research",
                 **({"Authorization":"Bearer "+TOKEN} if TOKEN else {})})
    with urllib.request.urlopen(request,timeout=20) as response:
        return json.load(response)
def main():
    repo=fetch("repos/mullermnm/flutter-lens")
    issues=[]
    for page in range(1,4):
        rows=fetch(f"repos/mullermnm/flutter-lens/issues?state=all&per_page=100&page={page}")
        issues.extend(i for i in rows if "pull_request" not in i)
        if len(rows)<100: break
    own=[i for i in issues if i.get("author_association") in ("OWNER","MEMBER","COLLABORATOR")]
    external=[i for i in issues if i not in own and i.get("user",{}).get("type")!="Bot"]
    snapshot={"time":datetime.datetime.now(datetime.timezone.utc).isoformat(),"repository":{"stars":repo["stargazers_count"],"forks":repo["forks_count"],"issues_sampled":len(issues),"maintainer_associated":len(own),"other_nonbot":len(external),"pagination_limit":300},
        "feedback":[{"number":i["number"],"title":i["title"],"state":i["state"],"url":i["html_url"],"updated_at":i["updated_at"]} for i in external],
        "external_signals":[]}
    for s in SOURCES:
        try:
            i=fetch(f"repos/{s['repository']}/issues/{s['number']}")
            snapshot["external_signals"].append({**s,"state":i["state"],"reactions":i.get("reactions",{}).get("total_count"),"comments":i["comments"]})
        except Exception as e:
            snapshot["external_signals"].append({"url":s["url"],"error":str(e)[:200]})
    out=Path(os.environ.get("REPORT_DIR","research-output"));out.mkdir(parents=True,exist_ok=True)
    (out/"snapshot.json").write_text(json.dumps(snapshot,indent=2)+"\n")
    print(json.dumps(snapshot,indent=2))
if __name__=="__main__": main()
