
import re


# ==========================================
# TEXT NORMALIZATION
# ==========================================

def normalize_text(text):
    """Normalize text for reliable keyword matching."""

    if text is None:
        return ""

    text = str(text).lower()

    # Preserve Python symbols such as @, #, and +
    text = re.sub(r"[^a-z0-9+#. ]", " ", text)

    return re.sub(r"\s+", " ", text).strip()


# ==========================================
# KEYWORD ALTERNATIVES
# ==========================================

KEYWORD_ALIASES = {

    # --------------------------------------
    # GENERAL PYTHON
    # --------------------------------------

    "programming language": [
        "coding language",
        "language used to program",
        "software language"
    ],

    "high level": [
        "high-level",
        "human readable language"
    ],

    "interpreted": [
        "executed by an interpreter",
        "runs through an interpreter"
    ],

    "general purpose": [
        "multipurpose",
        "used for different applications"
    ],

    "ai": [
        "artificial intelligence",
        "machine intelligence"
    ],

    "collection": [
        "group",
        "container",
        "set of values",
        "data structure",
        "list of values"
    ],

    "multiple values": [
        "many values",
        "several values",
        "store multiple values",
        "different values"
    ],

    "single variable": [
        "one variable",
        "single name",
        "one list"
    ],

    "elements": [
        "items",
        "values",
        "list items"
    ],

    "ordered": [
        "maintains order",
        "sequence",
        "items have positions"
    ],

    "mutable": [
        "modifiable",
        "changeable",
        "can be modified",
        "can be changed"
    ],

    # --------------------------------------
    # PYTHON DECORATORS
    # --------------------------------------

    "decorator": [
        "python decorator",
        "function decorator",
        "decorators"
    ],

    "higher order function": [
        "higher-order function",
        "higher order functions",
        "function that takes another function",
        "function accepting another function"
    ],

    "function as argument": [
        "function as an argument",
        "takes a function as input",
        "takes another function as input",
        "accepts a function as a parameter",
        "function passed as an argument"
    ],

    "wrapper": [
        "wrapper function",
        "wrapping function",
        "inner function"
    ],

    "modify behavior": [
        "modifies behavior",
        "modifies its behavior",
        "extends behavior",
        "changes behavior",
        "adds extra functionality",
        "additional functionality"
    ],

    "without changing original code": [
        "without changing the original code",
        "without modifying the original function",
        "without changing the original function",
        "without modifying original code"
    ],

    "closures": [
        "closure",
        "function closure",
        "nested function",
        "enclosing function"
    ],

    "at symbol": [
        "@ symbol",
        "at sign",
        "at decorator syntax",
        "using @"
    ],

    "functools wraps": [
        "functools.wraps",
        "wraps decorator",
        "functools wraps decorator"
    ],

    "metadata": [
        "function metadata",
        "original function name",
        "function documentation",
        "docstring",
        "preserve function name"
    ],

    "logging": [
        "log function calls",
        "recording function calls",
        "application logging"
    ],

    "authentication": [
        "user authentication",
        "verify user identity",
        "identity verification"
    ],

    "authorization": [
        "access control",
        "permission checking",
        "checking permissions"
    ],

    "caching": [
        "cache results",
        "memoization",
        "store function results"
    ],

    "validation": [
        "input validation",
        "checking input",
        "validate input"
    ],

    "execution time": [
        "measure execution time",
        "timing function execution",
        "performance measurement",
        "execution duration"
    ],

    # --------------------------------------
    # JAVA
    # --------------------------------------

    "object oriented": [
        "object-oriented",
        "oops",
        "based on objects and classes"
    ],

    "platform independent": [
        "cross platform",
        "runs on different platforms",
        "platform independence"
    ],

    "jvm": [
        "java virtual machine"
    ],

    "blueprint": [
        "template",
        "design",
        "plan"
    ],

    "objects": [
        "instances"
    ],

    "methods": [
        "functions",
        "behaviours",
        "behaviors"
    ],

    "variables": [
        "fields",
        "data members"
    ],

    "properties": [
        "characteristics",
        "attributes"
    ],

    # --------------------------------------
    # SQL
    # --------------------------------------

    "structured query language": [
        "sql language",
        "database query language"
    ],

    "database": [
        "data storage system",
        "database system"
    ],

    "retrieve": [
        "fetch",
        "get",
        "read"
    ],

    "insert": [
        "add",
        "add records",
        "add data"
    ],

    "update": [
        "modify",
        "change records",
        "change data"
    ],

    "delete": [
        "remove",
        "erase"
    ],

    "remove records": [
        "delete records",
        "delete rows",
        "remove rows"
    ],

    "delete rows": [
        "remove rows",
        "delete records"
    ],

    "table structure": [
        "table schema",
        "columns and table definition"
    ],

    "database object": [
        "table",
        "database structure"
    ],

    "entire table": [
        "whole table",
        "complete table"
    ],

    # --------------------------------------
    # DBMS
    # --------------------------------------

    "database management system": [
        "database management software",
        "software to manage databases"
    ],

    "store": [
        "save",
        "keep"
    ],

    "organize": [
        "arrange",
        "structure"
    ],

    "manage data": [
        "handle data",
        "control data"
    ],

    "unique": [
        "different",
        "distinct",
        "no duplicates"
    ],

    "identify": [
        "recognize",
        "distinguish"
    ],

    "record": [
        "row",
        "tuple"
    ],

    "null": [
        "empty value",
        "no value"
    ],

    "duplicate": [
        "repeated value",
        "same value"
    ],

    # --------------------------------------
    # DSA
    # --------------------------------------

    "efficiently": [
        "efficient manner",
        "quickly",
        "with less time"
    ],

    "access": [
        "retrieve",
        "use",
        "read"
    ],

    "index": [
        "position",
        "array position"
    ],

    "memory": [
        "memory locations",
        "storage"
    ],

    # --------------------------------------
    # COMPUTER NETWORKS
    # --------------------------------------

    "connected": [
        "linked",
        "joined",
        "interconnected"
    ],

    "computers": [
        "computer systems",
        "devices"
    ],

    "communication": [
        "exchange information",
        "communicate with each other",
        "data exchange"
    ],

    "share": [
        "sharing",
        "exchange"
    ],

    "resources": [
        "files",
        "printers",
        "hardware",
        "software resources"
    ],

    "internet protocol": [
        "ip"
    ],

    "address": [
        "network address",
        "numerical address"
    ],

    "device": [
        "computer",
        "system",
        "machine"
    ],

    "network": [
        "computer network",
        "connected network"
    ]
}


# ==========================================
# KEYWORD MATCHING
# ==========================================

def contains_phrase(phrase, answer):
    """Check whether a complete phrase exists in the answer."""

    if not phrase or not answer:
        return False

    pattern = (
        r"(?<!\w)"
        + re.escape(phrase)
        + r"(?!\w)"
    )

    return bool(re.search(pattern, answer))


def keyword_matches(keyword, answer):
    """
    Match an expected keyword or its alternatives.

    Supports:
    - Exact keyword matching
    - Alternative phrases
    - Technical synonyms
    - Bidirectional alias matching
    """

    keyword = normalize_text(keyword)
    answer = normalize_text(answer)

    if not keyword or not answer:
        return False

    search_terms = [keyword]

    # Find matching aliases
    for original, aliases in KEYWORD_ALIASES.items():

        normalized_original = normalize_text(original)

        normalized_aliases = [
            normalize_text(alias)
            for alias in aliases
        ]

        # Expected keyword is the original concept
        if keyword == normalized_original:

            search_terms.extend(normalized_aliases)

        # Expected keyword is one of the alternatives
        elif keyword in normalized_aliases:

            search_terms.append(normalized_original)

            search_terms.extend(
                term for term in normalized_aliases
                if term != keyword
            )

    # Remove duplicate search terms
    search_terms = list(set(search_terms))

    # Check all alternatives
    for term in search_terms:

        if contains_phrase(term, answer):
            return True

    return False


# ==========================================
# ANSWER EVALUATION
# ==========================================

def evaluate_answer(answer, expected_keywords, sample_answer):
    """
    Evaluate an interview answer using keyword matching.

    Maximum score: 5.

    This is a rule-based practice evaluator.
    It does not replace human interview evaluation.
    """

    # Check empty answer
    if not isinstance(answer, str) or not answer.strip():

        return {
            "score": 0,
            "max_score": 5,
            "feedback": "Please enter an answer before submitting.",
            "sample_answer": sample_answer
        }

    # Normalize answer
    cleaned_answer = normalize_text(answer)

    # Check answer length
    word_count = len(cleaned_answer.split())

    if word_count < 5:

        return {
            "score": 1,
            "max_score": 5,
            "feedback": (
                "Your answer is too short. "
                "Explain the concept in more detail."
            ),
            "sample_answer": sample_answer
        }

    # Validate expected keywords
    if not isinstance(expected_keywords, (list, tuple)):
        expected_keywords = []

    # Check expected concepts
    matched_keywords = []
    unmatched_keywords = []

    for keyword in expected_keywords:

        if keyword_matches(keyword, cleaned_answer):

            matched_keywords.append(keyword)

        else:

            unmatched_keywords.append(keyword)

    # Remove duplicate expected keywords
    total_keywords = len(expected_keywords)
    matched_count = len(matched_keywords)

    # Calculate score
    if total_keywords == 0:

        score = 3

    else:

        percentage = matched_count / total_keywords

        score = int((percentage * 5) + 0.5)

    # Keep score between 0 and 5
    score = max(0, min(score, 5))

    # ======================================
    # FEEDBACK GENERATION
    # ======================================

    if score == 5:

        feedback = (
            "Excellent answer! You covered all the important concepts."
        )

    elif score == 4:

        feedback = (
            "Very good answer! You covered most important concepts. "
            "Add a little more detail for a complete answer."
        )

    elif score == 3:

        feedback = (
            "Good attempt! You understood some important concepts. "
            "Try explaining the remaining points."
        )

    elif score == 2:

        feedback = (
            "Fair attempt. Your answer needs more relevant concepts "
            "and explanation."
        )

    elif score == 1:

        feedback = (
            "Your answer needs improvement. "
            "Review the topic and explain its key concepts."
        )

    else:

        feedback = (
            "No expected concepts were recognized. "
            "Review the topic and try again."
        )

    # Add recognized concepts
    if matched_keywords:

        feedback += (
            " Recognized concepts: "
            + ", ".join(matched_keywords)
            + "."
        )

    # Return result
    return {
        "score": score,
        "max_score": 5,
        "feedback": feedback,
        "sample_answer": sample_answer
    }


# ==========================================
# TESTING FUNCTION
# ==========================================

if __name__ == "__main__":

    test_answer = """
    A decorator in Python is a higher-order function that takes
    another function as an argument and modifies its behavior
    without changing the original function.

    It uses a wrapper function to execute additional code before
    and after calling the original function. The decorator returns
    the modified function.

    Decorators use closures and the @ symbol. They are commonly
    used for logging, authentication, authorization, caching,
    and validation.

    The functools.wraps function preserves the original function's
    metadata, such as its name and documentation.
    """

    test_keywords = [
        "decorator",
        "function",
        "wrapper",
        "higher order function",
        "closures"
    ]

    result = evaluate_answer(
        test_answer,
        test_keywords,
        "A decorator modifies another function's behavior."
    )

    print("\n========== EVALUATOR TEST ==========")
    print("Score:", result["score"], "/", result["max_score"])
    print("Feedback:", result["feedback"])
    print("====================================\n")
