import json
import math
from collections import Counter
from pathlib import Path
from time import perf_counter

from flask import Flask, jsonify, request
from flask_cors import CORS


BASE_DIR = Path(__file__).resolve().parent
SAMPLE_DATASET_PATH = BASE_DIR / "data" / "sample_files.json"
MAX_FILES = 25000

app = Flask(__name__)
CORS(app)


def normalize_file_entry(entry, index):
    if isinstance(entry, str):
        name = entry.strip()
        size = estimate_size(name, index)
    elif isinstance(entry, dict):
        name = str(entry.get("name", "")).strip()
        raw_size = entry.get("size", entry.get("bytes"))
        size = int(raw_size) if isinstance(raw_size, (int, float)) and raw_size >= 0 else estimate_size(name, index)
    else:
        raise ValueError("Each file must be a filename string or an object with a name.")

    if not name:
        raise ValueError("File names cannot be empty.")

    return {"name": name, "size": size}


def estimate_size(name, index):
    seed = sum(ord(char) for char in name) + (index * 97)
    return 24_000 + (seed % 4_800_000)


def merge_sort(values):
    if len(values) <= 1:
        return values[:]

    midpoint = len(values) // 2
    left = merge_sort(values[:midpoint])
    right = merge_sort(values[midpoint:])
    return merge(left, right)


def merge(left, right):
    merged = []
    left_index = 0
    right_index = 0

    while left_index < len(left) and right_index < len(right):
        if left[left_index] <= right[right_index]:
            merged.append(left[left_index])
            left_index += 1
        else:
            merged.append(right[right_index])
            right_index += 1

    merged.extend(left[left_index:])
    merged.extend(right[right_index:])
    return merged


def brute_force_duplicate_detection(file_names):
    start = perf_counter()
    duplicates = set()

    for outer_index in range(len(file_names)):
        for inner_index in range(outer_index + 1, len(file_names)):
            if file_names[outer_index] == file_names[inner_index]:
                duplicates.add(file_names[outer_index])
                break

    elapsed_ms = (perf_counter() - start) * 1000
    return build_algorithm_result("Brute Force", "O(n^2)", duplicates, elapsed_ms)


def merge_sort_scan_duplicate_detection(file_names):
    start = perf_counter()
    ordered_names = merge_sort(file_names)
    duplicates = set()

    for index in range(1, len(ordered_names)):
        if ordered_names[index] == ordered_names[index - 1]:
            duplicates.add(ordered_names[index])

    elapsed_ms = (perf_counter() - start) * 1000
    return build_algorithm_result("Merge Sort + Scan", "O(n log n)", duplicates, elapsed_ms)


def hash_set_duplicate_detection(file_names):
    start = perf_counter()
    seen = set()
    duplicates = set()

    for name in file_names:
        if name in seen:
            duplicates.add(name)
        else:
            seen.add(name)

    elapsed_ms = (perf_counter() - start) * 1000
    return build_algorithm_result("Hash Set", "O(n)", duplicates, elapsed_ms)


def build_algorithm_result(label, complexity, duplicates, elapsed_ms):
    return {
        "label": label,
        "complexity": complexity,
        "duplicate_files": sorted(duplicates),
        "duplicate_file_count": len(duplicates),
        "execution_time_ms": round(elapsed_ms, 4),
    }


def build_duplicate_groups(files):
    grouped = {}
    for file_entry in files:
        grouped.setdefault(file_entry["name"], []).append(file_entry)

    duplicate_groups = []
    duplicate_storage_saved = 0

    for name, entries in grouped.items():
        if len(entries) < 2:
            continue

        sizes = [entry["size"] for entry in entries]
        saved_bytes = sum(sizes) - max(sizes)
        duplicate_storage_saved += saved_bytes
        duplicate_groups.append(
            {
                "name": name,
                "copies": len(entries),
                "duplicate_copies": len(entries) - 1,
                "largest_copy_bytes": max(sizes),
                "storage_saved_bytes": saved_bytes,
            }
        )

    return sorted(duplicate_groups, key=lambda item: (-item["duplicate_copies"], item["name"])), duplicate_storage_saved


def analyze_files(files):
    file_names = [file_entry["name"] for file_entry in files]
    total_files = len(file_names)
    counts = Counter(file_names)
    unique_count = len(counts)
    duplicate_instances = sum(count - 1 for count in counts.values() if count > 1)
    duplicate_percentage = (duplicate_instances / total_files * 100) if total_files else 0
    duplicate_groups, storage_saved_bytes = build_duplicate_groups(files)

    algorithms = [
        brute_force_duplicate_detection(file_names),
        merge_sort_scan_duplicate_detection(file_names),
        hash_set_duplicate_detection(file_names),
    ]
    fastest_time = min(algorithm["execution_time_ms"] for algorithm in algorithms)

    for algorithm in algorithms:
        algorithm["is_fastest"] = math.isclose(algorithm["execution_time_ms"], fastest_time) or algorithm["execution_time_ms"] == fastest_time

    return {
        "summary": {
            "total_files": total_files,
            "unique_files": unique_count,
            "duplicate_file_names": len(duplicate_groups),
            "duplicate_count": duplicate_instances,
            "duplicate_percentage": round(duplicate_percentage, 2),
            "storage_saved_bytes": storage_saved_bytes,
        },
        "duplicate_groups": duplicate_groups,
        "algorithms": algorithms,
        "fastest_algorithm": next(algorithm for algorithm in algorithms if algorithm["is_fastest"]),
    }


def load_sample_dataset():
    with SAMPLE_DATASET_PATH.open("r", encoding="utf-8") as sample_file:
        return json.load(sample_file)


@app.get("/api/health")
def health_check():
    return jsonify({"status": "ok", "service": "Smart Duplicate File Detector API"})


@app.get("/api/sample")
def sample_dataset():
    files = load_sample_dataset()
    return jsonify({"files": files, "count": len(files)})


@app.post("/api/analyze")
def analyze():
    payload = request.get_json(silent=True) or {}
    raw_files = payload.get("files")

    if not isinstance(raw_files, list):
        return jsonify({"error": "Please provide files as an array of filenames or file objects."}), 400

    if not raw_files:
        return jsonify({"error": "Add at least one file before running analysis."}), 400

    if len(raw_files) > MAX_FILES:
        return jsonify({"error": f"Please analyze {MAX_FILES:,} files or fewer."}), 400

    try:
        files = [normalize_file_entry(entry, index) for index, entry in enumerate(raw_files)]
    except (TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    return jsonify(analyze_files(files))


if __name__ == "__main__":
    app.run(debug=True, port=5001)
