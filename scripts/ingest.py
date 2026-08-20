import os
import re
import json
from pathlib import Path

DOCS_DIR = r"C:\Users\Abalfazl Daryoushi\Desktop\liara\github\docs\public\llms"
OUTPUT_JSON = r"c:\Users\Abalfazl Daryoushi\Desktop\liara\proje\src\lib\rag\knowledge-base.json"

CATEGORIES = [
    "paas", "dbaas", "iaas", "ai", "object-storage",
    "email-server", "dns-management-system", "one-click-apps",
    "references", "overview", "mirrors", "tv"
]

PLATFORMS = [
    "nextjs", "nodejs", "python", "django", "fastapi", "flask",
    "laravel", "php", "react", "vue", "angular", "go", "dotnet",
    "docker", "static", "postgresql", "mysql", "mariadb", "mongodb",
    "redis", "elasticsearch", "rabbitmq", "wordpress", "directus",
    "ghost", "strapi", "n8n", "metabase", "mattermost"
]

def clean_content(text: str) -> str:
    lines = []
    for line in text.splitlines():
        lower_line = line.strip().lower()
        if "all links of docs" in lower_line or "all-links-llms.txt" in lower_line:
            continue
        if lower_line == "## all links" or lower_line == "# all links":
            continue
        lines.append(line)
    return "\n".join(lines).strip()

def extract_metadata(file_path: Path, rel_path: str):
    parts = [p.lower() for p in rel_path.replace("\\", "/").split("/")]
    
    category = "general"
    for cat in CATEGORIES:
        if cat in parts:
            category = cat
            break
            
    platform = None
    for p in PLATFORMS:
        if p in parts:
            platform = p
            break
            
    return category, platform

def parse_markdown_file(file_path: Path):
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    lines = content.splitlines()
    if not lines:
        return []

    # 1. Check for original link
    canonical_url = "https://docs.liara.ir"
    if lines[0].startswith("Original link:"):
        canonical_url = lines[0].replace("Original link:", "").strip()
        lines = lines[1:]
        content = "\n".join(lines)
    else:
        rel = file_path.relative_to(DOCS_DIR).as_posix().replace(".md", "")
        canonical_url = f"https://docs.liara.ir/{rel}/"

    # 2. Extract top-level page title
    page_title_match = re.search(r'^#\s+(.+)$', content, re.MULTILINE)
    page_title = page_title_match.group(1).strip() if page_title_match else file_path.stem

    rel_path = file_path.relative_to(DOCS_DIR).as_posix()
    category, platform = extract_metadata(file_path, rel_path)

    # 3. Heading-based chunking
    heading_pattern = re.compile(r'^(#{1,3})\s+(.+)$', re.MULTILINE)
    
    sections = []
    matches = list(heading_pattern.finditer(content))
    
    if not matches:
        cleaned = clean_content(content)
        if cleaned:
            sections.append({
                "id": f"{rel_path}#root",
                "pageUrl": canonical_url,
                "pageTitle": page_title,
                "sectionTitle": page_title,
                "category": category,
                "platform": platform,
                "relPath": rel_path,
                "breadcrumb": [category, platform, page_title] if platform else [category, page_title],
                "content": cleaned
            })
        return sections

    if matches[0].start() > 0:
        intro_text = content[:matches[0].start()].strip()
        cleaned_intro = clean_content(intro_text)
        if len(cleaned_intro) > 30:
            sections.append({
                "id": f"{rel_path}#intro",
                "pageUrl": canonical_url,
                "pageTitle": page_title,
                "sectionTitle": f"{page_title} - معرفی و مقدمه",
                "category": category,
                "platform": platform,
                "relPath": rel_path,
                "breadcrumb": [category, platform, page_title, "مقدمه"] if platform else [category, page_title, "مقدمه"],
                "content": cleaned_intro
            })

    for i, match in enumerate(matches):
        h_level = match.group(1)
        h_title = match.group(2).strip()
        
        start_idx = match.start()
        end_idx = matches[i + 1].start() if i + 1 < len(matches) else len(content)
        
        section_raw = content[start_idx:end_idx].strip()
        cleaned_section = clean_content(section_raw)
        
        if len(cleaned_section) < 20:
            continue

        slug = re.sub(r'[^\w\s-]', '', h_title).strip().replace(' ', '-').lower()
        section_id = f"{rel_path}#{slug}"
        
        breadcrumb = [category]
        if platform:
            breadcrumb.append(platform)
        breadcrumb.append(page_title)
        breadcrumb.append(h_title)

        sections.append({
            "id": section_id,
            "pageUrl": canonical_url,
            "pageTitle": page_title,
            "sectionTitle": f"{page_title} > {h_title}",
            "category": category,
            "platform": platform,
            "relPath": rel_path,
            "breadcrumb": breadcrumb,
            "content": cleaned_section
        })

    return sections

def build_knowledge_base():
    docs_path = Path(DOCS_DIR)
    all_chunks = []
    
    files = list(docs_path.glob("**/*.md"))
    print(f"Found {len(files)} markdown documentation files in {DOCS_DIR}")
    
    for f in sorted(files):
        try:
            chunks = parse_markdown_file(f)
            all_chunks.extend(chunks)
        except Exception as e:
            print(f"Error parsing {f}: {e}")

    print(f"Generated {len(all_chunks)} semantic heading-based chunks.")
    
    total_words = sum(len(c["content"].split()) for c in all_chunks)
    estimated_tokens = int(total_words * 1.3)
    
    print(f"Total words: {total_words}, Estimated tokens: {estimated_tokens}")
    print(f"Estimated Embedding Cost (at $0.02 / 1M tokens text-embedding-3-small): ${(estimated_tokens / 1_000_000) * 0.02:.5f} USD")

    output_path = Path(OUTPUT_JSON)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    kb_data = {
        "metadata": {
            "totalDocuments": len(files),
            "totalChunks": len(all_chunks),
            "totalWords": total_words,
            "estimatedTokens": estimated_tokens,
            "embeddingModel": "text-embedding-3-small",
            "categories": CATEGORIES,
            "platforms": PLATFORMS,
            "generatedAt": "2026-08-20T12:30:00Z"
        },
        "chunks": all_chunks
    }

    with open(output_path, "w", encoding="utf-8") as out_f:
        json.dump(kb_data, out_f, ensure_ascii=False, indent=2)

    print(f"Knowledge base successfully saved to: {OUTPUT_JSON}")

if __name__ == "__main__":
    build_knowledge_base()
