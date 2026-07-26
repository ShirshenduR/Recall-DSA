"""
Recall DB Seeder
Populates learning phases, patterns, companies, and classic DSA problems.
Run: python seed.py
"""

from database import engine, SessionLocal, Base
import models

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        print("Seeding database...")

        # 1. Seed Learning Phases
        phases_data = [
            {
                "name": "Phase 1: Arrays & Hashing",
                "order": 1,
                "required_patterns": ["Arrays & Hashing"]
            },
            {
                "name": "Phase 2: Two Pointers & Sliding Window",
                "order": 2,
                "required_patterns": ["Two Pointers", "Sliding Window"]
            },
            {
                "name": "Phase 3: Stack & Binary Search",
                "order": 3,
                "required_patterns": ["Stack", "Binary Search"]
            },
            {
                "name": "Phase 4: Linked Lists & Fast/Slow Pointers",
                "order": 4,
                "required_patterns": ["Fast & Slow Pointers"]
            },
            {
                "name": "Phase 5: Trees & Graphs",
                "order": 5,
                "required_patterns": ["Trees", "Graphs"]
            },
            {
                "name": "Phase 6: Dynamic Programming & Heaps",
                "order": 6,
                "required_patterns": ["Dynamic Programming", "Heap / Priority Queue"]
            }
        ]

        for p_data in phases_data:
            existing = db.query(models.LearningPhase).filter_by(order=p_data["order"]).first()
            if not existing:
                phase = models.LearningPhase(
                    name=p_data["name"],
                    order=p_data["order"],
                    required_patterns=p_data["required_patterns"]
                )
                db.add(phase)
        db.commit()

        # 2. Seed Patterns
        patterns_map = {}
        pattern_names = [
            ("Arrays & Hashing", "Basic array manipulations and hash map lookups."),
            ("Two Pointers", "Using left/right pointers to narrow down search spaces."),
            ("Sliding Window", "Tracking contiguous subsegment stats efficiently."),
            ("Fast & Slow Pointers", "Cycle detection and finding middle nodes."),
            ("Stack", "LIFO tracking for nested structures and monotonic stacks."),
            ("Binary Search", "Logarithmic time search on sorted space."),
            ("Trees", "Recursion, DFS, BFS traversal on binary trees."),
            ("Graphs", "Graph traversal, topological sort, shortest path."),
            ("Dynamic Programming", "Memoization and bottom-up tabular optimization."),
            ("Heap / Priority Queue", "Tracking k-largest or smallest elements efficiently.")
        ]

        for name, desc in pattern_names:
            pat = db.query(models.Pattern).filter_by(name=name).first()
            if not pat:
                pat = models.Pattern(name=name, description=desc)
                db.add(pat)
                db.commit()
                db.refresh(pat)
            patterns_map[name] = pat

        # 3. Seed Companies
        companies_map = {}
        company_names = ["Amazon", "Google", "Meta", "Microsoft", "Apple"]
        for cname in company_names:
            comp = db.query(models.CompanyTag).filter_by(company_name=cname).first()
            if not comp:
                comp = models.CompanyTag(company_name=cname)
                db.add(comp)
                db.commit()
                db.refresh(comp)
            companies_map[cname] = comp

        # 4. Seed Problems
        problems_seed = [
            {
                "leetcode_slug": "two-sum",
                "title": "Two Sum",
                "difficulty": "Easy",
                "url": "https://leetcode.com/problems/two-sum/",
                "patterns": ["Arrays & Hashing"],
                "companies": ["Amazon", "Google"]
            },
            {
                "leetcode_slug": "valid-anagram",
                "title": "Valid Anagram",
                "difficulty": "Easy",
                "url": "https://leetcode.com/problems/valid-anagram/",
                "patterns": ["Arrays & Hashing"],
                "companies": ["Amazon"]
            },
            {
                "leetcode_slug": "3sum",
                "title": "3Sum",
                "difficulty": "Medium",
                "url": "https://leetcode.com/problems/3sum/",
                "patterns": ["Two Pointers"],
                "companies": ["Meta", "Amazon"]
            },
            {
                "leetcode_slug": "container-with-most-water",
                "title": "Container With Most Water",
                "difficulty": "Medium",
                "url": "https://leetcode.com/problems/container-with-most-water/",
                "patterns": ["Two Pointers"],
                "companies": ["Google", "Amazon"]
            },
            {
                "leetcode_slug": "longest-substring-without-repeating-characters",
                "title": "Longest Substring Without Repeating Characters",
                "difficulty": "Medium",
                "url": "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
                "patterns": ["Sliding Window"],
                "companies": ["Amazon", "Meta"]
            },
            {
                "leetcode_slug": "valid-parentheses",
                "title": "Valid Parentheses",
                "difficulty": "Easy",
                "url": "https://leetcode.com/problems/valid-parentheses/",
                "patterns": ["Stack"],
                "companies": ["Microsoft", "Amazon"]
            },
            {
                "leetcode_slug": "binary-search",
                "title": "Binary Search",
                "difficulty": "Easy",
                "url": "https://leetcode.com/problems/binary-search/",
                "patterns": ["Binary Search"],
                "companies": ["Apple"]
            },
            {
                "leetcode_slug": "linked-list-cycle",
                "title": "Linked List Cycle",
                "difficulty": "Easy",
                "url": "https://leetcode.com/problems/linked-list-cycle/",
                "patterns": ["Fast & Slow Pointers"],
                "companies": ["Amazon"]
            },
            {
                "leetcode_slug": "invert-binary-tree",
                "title": "Invert Binary Tree",
                "difficulty": "Easy",
                "url": "https://leetcode.com/problems/invert-binary-tree/",
                "patterns": ["Trees"],
                "companies": ["Google"]
            },
            {
                "leetcode_slug": "number-of-islands",
                "title": "Number of Islands",
                "difficulty": "Medium",
                "url": "https://leetcode.com/problems/number-of-islands/",
                "patterns": ["Graphs"],
                "companies": ["Amazon", "Microsoft"]
            },
            {
                "leetcode_slug": "climbing-stairs",
                "title": "Climbing Stairs",
                "difficulty": "Easy",
                "url": "https://leetcode.com/problems/climbing-stairs/",
                "patterns": ["Dynamic Programming"],
                "companies": ["Amazon"]
            },
            {
                "leetcode_slug": "coin-change",
                "title": "Coin Change",
                "difficulty": "Medium",
                "url": "https://leetcode.com/problems/coin-change/",
                "patterns": ["Dynamic Programming"],
                "companies": ["Amazon", "Meta"]
            }
        ]

        for p_info in problems_seed:
            prob = db.query(models.Problem).filter_by(leetcode_slug=p_info["leetcode_slug"]).first()
            if not prob:
                prob = models.Problem(
                    leetcode_slug=p_info["leetcode_slug"],
                    title=p_info["title"],
                    difficulty=p_info["difficulty"],
                    url=p_info["url"]
                )
                for pat_name in p_info["patterns"]:
                    if pat_name in patterns_map:
                        prob.patterns.append(patterns_map[pat_name])
                for comp_name in p_info["companies"]:
                    if comp_name in companies_map:
                        prob.companies.append(companies_map[comp_name])
                db.add(prob)

        db.commit()
        print("Database seeded successfully!")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
