import os
from dulwich.repo import Repo
from dulwich.porcelain import init, add, commit, remote_add, status
import shutil

repo_dir = os.path.abspath(".")

print("Initializing git repository in", repo_dir)
if not os.path.exists(os.path.join(repo_dir, ".git")):
    repo = init(repo_dir)
else:
    repo = Repo(repo_dir)

# Add all tracked files respecting gitignore
print("Adding files to git index...")
# Collect files manually or via add
tracked_files = []
ignored_dirs = {
    'node_modules', '.git', 'dist', '__pycache__', '.pytest_cache',
    'venv', '.venv', 'env', 'ENV'
}
ignored_files = {
    '.env', '.env.local', 'data.json'
}

for root, dirs, files in os.walk(repo_dir):
    # filter ignored dirs in place
    dirs[:] = [d for d in dirs if d not in ignored_dirs and not d.startswith('.')]
    for file in files:
        if file in ignored_files or file.endswith('.log') or file.endswith('.pyc'):
            continue
        full_path = os.path.join(root, file)
        rel_path = os.path.relpath(full_path, repo_dir).replace("\\", "/")
        tracked_files.append(rel_path)

print(f"Staging {len(tracked_files)} files...")
add(repo_dir, paths=tracked_files)

print("Committing files...")
c = commit(
    repo_dir,
    message=b"Initial commit: NeuroPulse AI full-stack mental health platform with Groq LLM & Scikit-Learn models",
    author=b"Samruddhi Deshmukh <samruddhi@neuropulse.ai>",
    committer=b"Samruddhi Deshmukh <samruddhi@neuropulse.ai>"
)
print("Commit created:", c)

# Add remote origin
remote_url = b"https://github.com/SamruddhiDeshmukh2008/NeuroPulse-AI.git"
try:
    remote_add(repo_dir, b"origin", remote_url)
    print("Added remote origin:", remote_url.decode())
except Exception as e:
    print("Remote note:", e)

print("Git repository initialized and committed successfully!")
