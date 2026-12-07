
# ==========================================
# CAREERPATH AI - INTERVIEW QUESTION BANK
# Beginner, Intermediate and Advanced
# ==========================================

INTERVIEW_QUESTIONS = {
    # =================================
    # PYTHON
    # =================================

    "Python": {
        "Beginner": [
            {
                "id": "python_001",
                "question": "What is Python?",
                "expected_keywords": [
                    "programming language",
                    "automation",
                    "web development",
                    "data analysis",
                    "AI"
                ],
                "sample_answer": (
                    "Python is a high-level, interpreted, general-purpose "
                    "programming language. It is widely used in web development, "
                    "automation, data analysis and artificial intelligence."
                )
            },
            {
                "id": "python_002",
                "question": "What are lists in Python?",
                "expected_keywords": [
                    "collection",
                    "multiple values",
                    "single variable",
                    "ordered",
                    "mutable"
                ],
                "sample_answer": (
                    "A list in Python is an ordered and mutable collection "
                    "of elements. It can store multiple values and allows "
                    "adding, removing and modifying items."
                )
            }
        ],

        "Intermediate": [
            {
                "id": "python_int_001",
                "question": "What is the difference between a list and a tuple in Python?",
                "expected_keywords": [
                    "list",
                    "tuple",
                    "mutable",
                    "immutable",
                    "square brackets",
                    "parentheses"
                ],
                "sample_answer": (
                    "A list and a tuple are used to store multiple values. "
                    "A list is mutable, meaning its elements can be changed. "
                    "A tuple is immutable, meaning its elements cannot be changed. "
                    "Lists use square brackets, while tuples use parentheses."
                )
            },
            {
                "id": "python_int_002",
                "question": "What is exception handling in Python?",
                "expected_keywords": [
                    "error",
                    "exception",
                    "try",
                    "except",
                    "finally"
                ],
                "sample_answer": (
                    "Exception handling is used to handle runtime errors "
                    "without abruptly stopping a program. Python uses try "
                    "and except blocks to handle exceptions. The finally "
                    "block executes whether an exception occurs or not."
                )
            }
        ],

        "Advanced": [
            {
                "id": "python_adv_001",
                "question": "Explain Python decorators and how they work.",
                "expected_keywords": [
                    "decorator",
                    "function",
                    "wrapper",
                    "higher order function",
                    "modify behavior"
                ],
                "sample_answer": (
                    "A decorator is a function that takes another function "
                    "as input and extends or modifies its behavior without "
                    "changing its original code. It commonly uses a wrapper "
                    "function and is applied using the @ symbol."
                )
            },
            {
                "id": "python_adv_002",
                "question": "What is the difference between shallow copy and deep copy in Python?",
                "expected_keywords": [
                    "shallow copy",
                    "deep copy",
                    "copy module",
                    "nested objects",
                    "independent copy"
                ],
                "sample_answer": (
                    "A shallow copy creates a new outer object but keeps "
                    "references to nested objects. A deep copy recursively "
                    "copies nested objects, creating independent copies. "
                    "Python provides the copy module with copy() and deepcopy()."
                )
            },
            {
                "id": "python_adv_003",
                "question": "Explain Python generators and the yield keyword.",
                "expected_keywords": [
                    "generator",
                    "yield",
                    "iterator",
                    "lazy evaluation",
                    "memory efficient"
                ],
                "sample_answer": (
                    "A generator is a special iterator that produces values "
                    "one at a time. The yield keyword returns a value while "
                    "preserving the function state. Generators use lazy "
                    "evaluation and can save memory when processing large datasets."
                )
            },
            {
                "id": "python_adv_004",
                "question": "What is the Global Interpreter Lock (GIL) in Python?",
                "expected_keywords": [
                    "global interpreter lock",
                    "GIL",
                    "thread",
                    "execution",
                    "thread safety",
                    "CPU bound"
                ],
                "sample_answer": (
                    "The Global Interpreter Lock is a mechanism in traditional "
                    "CPython builds that allows only one thread at a time to "
                    "execute Python bytecode within an interpreter. It affects "
                    "CPU-bound multithreaded programs, while threads can still "
                    "help with many I/O-bound tasks."
                )
            },
            {
                "id": "python_adv_005",
                "question": "Explain context managers and the with statement in Python.",
                "expected_keywords": [
                    "context manager",
                    "with statement",
                    "resource management",
                    "enter",
                    "exit",
                    "cleanup"
                ],
                "sample_answer": (
                    "A context manager manages resources such as files and "
                    "ensures proper cleanup. The with statement uses the "
                    "context manager protocol, including __enter__() and "
                    "__exit__(), to handle setup and cleanup automatically."
                )
            }
        ]
    },

    # =================================
    # JAVA
    # =================================

    "Java": {
        "Beginner": [
            {
                "id": "java_001",
                "question": "What is Java?",
                "expected_keywords": [
                    "programming language",
                    "object oriented",
                    "platform independent",
                    "JVM",
                    "software development"
                ],
                "sample_answer": (
                    "Java is a high-level, object-oriented programming "
                    "language. It is platform independent because "
                    "Java programs run on the Java Virtual Machine (JVM)."
                )
            },
            {
                "id": "java_002",
                "question": "What is a class in Java?",
                "expected_keywords": [
                    "blueprint",
                    "objects",
                    "methods",
                    "variables",
                    "properties"
                ],
                "sample_answer": (
                    "A class in Java is a blueprint for creating objects. "
                    "It defines variables and methods that describe "
                    "the properties and behaviour of objects."
                )
            }
        ],

        "Intermediate": [
            {
                "id": "java_int_001",
                "question": "What is inheritance in Java?",
                "expected_keywords": [
                    "inheritance",
                    "parent class",
                    "child class",
                    "code reuse",
                    "extends"
                ],
                "sample_answer": (
                    "Inheritance is an object-oriented programming concept "
                    "where a child class acquires properties and methods "
                    "from a parent class. Java uses the extends keyword "
                    "for class inheritance. It supports code reuse."
                )
            },
            {
                "id": "java_int_002",
                "question": "What is the difference between an abstract class and an interface in Java?",
                "expected_keywords": [
                    "abstract class",
                    "interface",
                    "abstract methods",
                    "implementation",
                    "implements"
                ],
                "sample_answer": (
                    "An abstract class is a class that cannot be directly "
                    "instantiated and can contain abstract and concrete methods. "
                    "An interface defines a contract that implementing classes "
                    "must follow. Java uses the implements keyword for interfaces."
                )
            }
        ],

        "Advanced": [
            {
                "id": "java_adv_001",
                "question": "Explain method overloading and method overriding in Java.",
                "expected_keywords": [
                    "method overloading",
                    "method overriding",
                    "same method name",
                    "parameters",
                    "inheritance",
                    "runtime polymorphism"
                ],
                "sample_answer": (
                    "Method overloading means defining methods with the same "
                    "name but different parameter lists in one class. Method "
                    "overriding occurs when a subclass provides its own "
                    "implementation of an inherited method. Overloading is "
                    "resolved at compile time, while overriding supports "
                    "runtime polymorphism."
                )
            },
            {
                "id": "java_adv_002",
                "question": "What is the Java Collections Framework?",
                "expected_keywords": [
                    "collections framework",
                    "collection",
                    "list",
                    "set",
                    "map",
                    "data structures"
                ],
                "sample_answer": (
                    "The Java Collections Framework is a set of interfaces "
                    "and classes for storing and manipulating groups of objects. "
                    "It includes interfaces such as List, Set and Queue, and "
                    "implementations such as ArrayList, HashSet and HashMap."
                )
            },
            {
                "id": "java_adv_003",
                "question": "Explain the four main principles of object-oriented programming.",
                "expected_keywords": [
                    "encapsulation",
                    "inheritance",
                    "polymorphism",
                    "abstraction",
                    "object oriented"
                ],
                "sample_answer": (
                    "The four main OOP principles are encapsulation, inheritance, "
                    "polymorphism and abstraction. Encapsulation protects data, "
                    "inheritance supports code reuse, polymorphism allows different "
                    "implementations through a common interface, and abstraction "
                    "hides implementation details."
                )
            },
            {
                "id": "java_adv_004",
                "question": "What is multithreading in Java and why is it used?",
                "expected_keywords": [
                    "multithreading",
                    "thread",
                    "concurrency",
                    "parallel",
                    "run simultaneously",
                    "shared resources"
                ],
                "sample_answer": (
                    "Multithreading allows multiple threads to execute "
                    "concurrently within a program. It can improve responsiveness "
                    "and resource utilization. Shared resources must be managed "
                    "carefully to avoid race conditions and other synchronization "
                    "problems."
                )
            },
            {
                "id": "java_adv_005",
                "question": "Explain checked and unchecked exceptions in Java.",
                "expected_keywords": [
                    "checked exception",
                    "unchecked exception",
                    "compile time",
                    "runtime",
                    "try",
                    "catch",
                    "throws"
                ],
                "sample_answer": (
                    "Checked exceptions are checked by the compiler and must "
                    "be caught or declared using throws. Unchecked exceptions "
                    "occur at runtime and are subclasses of RuntimeException. "
                    "Both can be handled using try and catch."
                )
            }
        ]
    },

    # =================================
    # SQL
    # =================================

    "SQL": {
        "Beginner": [
            {
                "id": "sql_001",
                "question": "What is SQL?",
                "expected_keywords": [
                    "structured query language",
                    "database",
                    "retrieve",
                    "insert",
                    "update",
                    "delete"
                ],
                "sample_answer": (
                    "SQL stands for Structured Query Language. "
                    "It is used to communicate with relational databases "
                    "and retrieve, insert, update and delete data."
                )
            },
            {
                "id": "sql_002",
                "question": "What is the difference between DELETE and DROP?",
                "expected_keywords": [
                    "remove records",
                    "delete rows",
                    "table structure",
                    "database object",
                    "entire table"
                ],
                "sample_answer": (
                    "DELETE removes selected records from a table "
                    "while keeping the table structure. DROP removes "
                    "the entire database object, including its structure."
                )
            }
        ],

        "Intermediate": [
            {
                "id": "sql_int_001",
                "question": "What is the difference between INNER JOIN and LEFT JOIN?",
                "expected_keywords": [
                    "inner join",
                    "left join",
                    "matching records",
                    "both tables",
                    "all records",
                    "null"
                ],
                "sample_answer": (
                    "INNER JOIN returns only matching records from both tables. "
                    "LEFT JOIN returns all records from the left table and "
                    "matching records from the right table. If there is no "
                    "match, the right table columns contain NULL values."
                )
            },
            {
                "id": "sql_int_002",
                "question": "What is the GROUP BY clause in SQL?",
                "expected_keywords": [
                    "group rows",
                    "same values",
                    "aggregate functions",
                    "count",
                    "sum",
                    "average"
                ],
                "sample_answer": (
                    "GROUP BY is used to group rows that have the same values "
                    "in specified columns. It is commonly used with aggregate "
                    "functions such as COUNT, SUM and AVG to summarize data."
                )
            }
        ],

        "Advanced": [
            {
                "id": "sql_adv_001",
                "question": "What is a common table expression (CTE) in SQL?",
                "expected_keywords": [
                    "common table expression",
                    "CTE",
                    "with",
                    "temporary result",
                    "query",
                    "readability"
                ],
                "sample_answer": (
                    "A common table expression is a named temporary result set "
                    "defined using the WITH clause. It exists for a single SQL "
                    "statement and can make complex queries easier to read and "
                    "maintain. Recursive CTEs can process hierarchical data."
                )
            },
            {
                "id": "sql_adv_002",
                "question": "Explain the difference between a clustered and a non-clustered index.",
                "expected_keywords": [
                    "clustered index",
                    "non clustered index",
                    "index",
                    "data order",
                    "separate structure",
                    "lookup"
                ],
                "sample_answer": (
                    "A clustered index determines how table rows are organized "
                    "by the index key in database systems that support this "
                    "organization. A non-clustered index is a separate structure "
                    "that stores indexed values and row locators. Exact "
                    "implementation details vary by database system."
                )
            },
            {
                "id": "sql_adv_003",
                "question": "What are SQL window functions? Give examples.",
                "expected_keywords": [
                    "window function",
                    "over",
                    "partition by",
                    "order by",
                    "rank",
                    "row number",
                    "aggregate"
                ],
                "sample_answer": (
                    "Window functions perform calculations across related rows "
                    "without combining them into one result row. They use the "
                    "OVER clause and may include PARTITION BY and ORDER BY. "
                    "Examples include ROW_NUMBER, RANK and running totals using SUM."
                )
            },
            {
                "id": "sql_adv_004",
                "question": "What is a database transaction and explain ACID properties.",
                "expected_keywords": [
                    "transaction",
                    "atomicity",
                    "consistency",
                    "isolation",
                    "durability",
                    "commit",
                    "rollback"
                ],
                "sample_answer": (
                    "A transaction is a logical unit of database work. "
                    "ACID stands for Atomicity, Consistency, Isolation and "
                    "Durability. These properties help ensure transactions "
                    "are completed reliably. COMMIT saves a transaction, "
                    "while ROLLBACK cancels its changes."
                )
            },
            {
                "id": "sql_adv_005",
                "question": "How would you identify duplicate records in a SQL table?",
                "expected_keywords": [
                    "group by",
                    "having",
                    "count",
                    "duplicate",
                    "records",
                    "columns"
                ],
                "sample_answer": (
                    "Duplicates can be identified by grouping rows using "
                    "the columns that should be unique and filtering groups "
                    "with HAVING COUNT(*) greater than one. The selected "
                    "columns depend on the business rule defining a duplicate."
                )
            }
        ]
    },

    # =================================
    # DBMS
    # =================================

    "DBMS": {
        "Beginner": [
            {
                "id": "dbms_001",
                "question": "What is DBMS?",
                "expected_keywords": [
                    "database management system",
                    "store",
                    "organize",
                    "retrieve",
                    "manage data"
                ],
                "sample_answer": (
                    "DBMS stands for Database Management System. "
                    "It is software used to store, organize, retrieve "
                    "and manage data in a database."
                )
            },
            {
                "id": "dbms_002",
                "question": "What is a primary key?",
                "expected_keywords": [
                    "unique",
                    "identify",
                    "record",
                    "duplicate",
                    "null"
                ],
                "sample_answer": (
                    "A primary key is a column or combination of columns "
                    "that uniquely identifies each record in a table. "
                    "It cannot contain duplicate or NULL values."
                )
            }
        ],

        "Intermediate": [
            {
                "id": "dbms_int_001",
                "question": "What is database normalization?",
                "expected_keywords": [
                    "normalization",
                    "organize data",
                    "redundancy",
                    "duplicate data",
                    "data integrity"
                ],
                "sample_answer": (
                    "Database normalization is the process of organizing "
                    "database tables to reduce data redundancy and improve "
                    "data integrity. It divides data into related tables "
                    "and establishes relationships between them."
                )
            },
            {
                "id": "dbms_int_002",
                "question": "What is the difference between a primary key and a foreign key?",
                "expected_keywords": [
                    "primary key",
                    "foreign key",
                    "unique",
                    "relationship",
                    "another table",
                    "reference"
                ],
                "sample_answer": (
                    "A primary key uniquely identifies each record in a table. "
                    "A foreign key is a column that references a primary key "
                    "in another table. It is used to establish relationships "
                    "between tables."
                )
            }
        ],

        "Advanced": [
            {
                "id": "dbms_adv_001",
                "question": "Explain the differences between 1NF, 2NF and 3NF.",
                "expected_keywords": [
                    "first normal form",
                    "1NF",
                    "second normal form",
                    "2NF",
                    "third normal form",
                    "3NF",
                    "atomic",
                    "partial dependency",
                    "transitive dependency"
                ],
                "sample_answer": (
                    "First Normal Form requires atomic values and no repeating "
                    "groups. Second Normal Form requires 1NF and no partial "
                    "dependency of a non-key attribute on part of a candidate "
                    "key. Third Normal Form requires 2NF and removes transitive "
                    "dependencies of non-key attributes on keys."
                )
            },
            {
                "id": "dbms_adv_002",
                "question": "What is database deadlock and how can it be handled?",
                "expected_keywords": [
                    "deadlock",
                    "transactions",
                    "resources",
                    "wait",
                    "circular wait",
                    "prevention",
                    "detection",
                    "rollback"
                ],
                "sample_answer": (
                    "A deadlock occurs when transactions wait indefinitely "
                    "for resources held by one another. Databases can handle "
                    "deadlocks through prevention, detection and recovery. "
                    "A database may detect a cycle in the wait-for graph "
                    "and roll back one transaction."
                )
            },
            {
                "id": "dbms_adv_003",
                "question": "Explain serializability in database transactions.",
                "expected_keywords": [
                    "serializability",
                    "concurrent",
                    "transactions",
                    "serial schedule",
                    "conflict",
                    "equivalent",
                    "consistency"
                ],
                "sample_answer": (
                    "Serializability is a correctness criterion for concurrent "
                    "transaction schedules. A schedule is serializable when "
                    "its effect is equivalent to some serial execution of "
                    "the same transactions. Conflict serializability can be "
                    "tested using a precedence graph."
                )
            },
            {
                "id": "dbms_adv_004",
                "question": "What is the difference between horizontal and vertical database partitioning?",
                "expected_keywords": [
                    "horizontal partitioning",
                    "vertical partitioning",
                    "rows",
                    "columns",
                    "partition",
                    "performance",
                    "data distribution"
                ],
                "sample_answer": (
                    "Horizontal partitioning divides a table into subsets "
                    "of rows, often using a range or key. Vertical partitioning "
                    "divides a table by columns, commonly keeping the key with "
                    "each partition so rows can be reassembled. Both can help "
                    "manage data and performance."
                )
            },
            {
                "id": "dbms_adv_005",
                "question": "Explain the purpose of database indexing and its trade-offs.",
                "expected_keywords": [
                    "indexing",
                    "index",
                    "search",
                    "query performance",
                    "read",
                    "write",
                    "storage",
                    "maintenance"
                ],
                "sample_answer": (
                    "An index is a data structure that helps a database find "
                    "rows more quickly. Indexes can improve read and search "
                    "performance, but they require storage and additional "
                    "maintenance during inserts, updates and deletes. Good "
                    "indexes depend on query patterns."
                )
            }
        ]
    },

    # =================================
    # DATA STRUCTURES AND ALGORITHMS
    # =================================

    "DSA": {
        "Beginner": [
            {
                "id": "dsa_001",
                "question": "What is a data structure?",
                "expected_keywords": [
                    "organize",
                    "store",
                    "data",
                    "efficiently",
                    "access"
                ],
                "sample_answer": (
                    "A data structure is a way of organizing and storing "
                    "data so that it can be accessed and modified efficiently. "
                    "Examples include arrays, linked lists, stacks and queues."
                )
            },
            {
                "id": "dsa_002",
                "question": "What is an array?",
                "expected_keywords": [
                    "collection",
                    "elements",
                    "index",
                    "memory",
                    "access"
                ],
                "sample_answer": (
                    "An array is a collection of elements stored in "
                    "contiguous memory locations in many common implementations. "
                    "Elements can be accessed using their index."
                )
            }
        ],

        "Intermediate": [
            {
                "id": "dsa_int_001",
                "question": "What is binary search?",
                "expected_keywords": [
                    "binary search",
                    "sorted array",
                    "middle element",
                    "divide",
                    "half",
                    "logarithmic time"
                ],
                "sample_answer": (
                    "Binary search is an efficient searching algorithm "
                    "that works on sorted data. It compares the target "
                    "with the middle element and repeatedly divides the "
                    "search area in half. Its time complexity is O(log n)."
                )
            },
            {
                "id": "dsa_int_002",
                "question": "What is the difference between a stack and a queue?",
                "expected_keywords": [
                    "stack",
                    "queue",
                    "LIFO",
                    "FIFO",
                    "push",
                    "pop",
                    "enqueue",
                    "dequeue"
                ],
                "sample_answer": (
                    "A stack follows LIFO, meaning Last In First Out. "
                    "It uses push to insert and pop to remove elements. "
                    "A queue follows FIFO, meaning First In First Out. "
                    "It uses enqueue to insert and dequeue to remove elements."
                )
            }
        ],

        "Advanced": [
            {
                "id": "dsa_adv_001",
                "question": "Explain the time complexity of merge sort and why it is efficient.",
                "expected_keywords": [
                    "merge sort",
                    "divide and conquer",
                    "O(n log n)",
                    "time complexity",
                    "merge",
                    "stable"
                ],
                "sample_answer": (
                    "Merge sort uses divide and conquer: it splits an array, "
                    "sorts the parts recursively and merges them. Its time "
                    "complexity is O(n log n) in best, average and worst cases. "
                    "It is stable when implemented appropriately and typically "
                    "requires O(n) extra space for arrays."
                )
            },
            {
                "id": "dsa_adv_002",
                "question": "What is a hash table and how are collisions handled?",
                "expected_keywords": [
                    "hash table",
                    "hash function",
                    "collision",
                    "chaining",
                    "open addressing",
                    "key",
                    "value"
                ],
                "sample_answer": (
                    "A hash table stores key-value pairs using a hash function "
                    "to map keys to positions. A collision occurs when keys "
                    "map to the same position. Common collision-handling methods "
                    "include separate chaining and open addressing."
                )
            },
            {
                "id": "dsa_adv_003",
                "question": "Explain depth-first search and breadth-first search.",
                "expected_keywords": [
                    "depth first search",
                    "DFS",
                    "breadth first search",
                    "BFS",
                    "stack",
                    "queue",
                    "graph",
                    "visited"
                ],
                "sample_answer": (
                    "Depth-first search explores a path deeply before "
                    "backtracking and is commonly implemented using recursion "
                    "or a stack. Breadth-first search explores neighbors level "
                    "by level using a queue. Both use a visited set to avoid "
                    "repeated processing in graphs."
                )
            },
            {
                "id": "dsa_adv_004",
                "question": "What is dynamic programming and when is it useful?",
                "expected_keywords": [
                    "dynamic programming",
                    "overlapping subproblems",
                    "optimal substructure",
                    "memoization",
                    "tabulation",
                    "reuse results"
                ],
                "sample_answer": (
                    "Dynamic programming solves problems by storing and "
                    "reusing results of smaller subproblems. It is useful "
                    "when a problem has overlapping subproblems and optimal "
                    "substructure. Common approaches are top-down memoization "
                    "and bottom-up tabulation."
                )
            },
            {
                "id": "dsa_adv_005",
                "question": "Compare an AVL tree and a binary search tree.",
                "expected_keywords": [
                    "AVL tree",
                    "binary search tree",
                    "BST",
                    "balanced",
                    "height",
                    "rotation",
                    "search complexity"
                ],
                "sample_answer": (
                    "A binary search tree orders keys so values in the left "
                    "subtree are smaller and values in the right subtree are "
                    "larger, but it can become unbalanced. An AVL tree is a "
                    "self-balancing BST that uses rotations to keep subtree "
                    "heights balanced, ensuring O(log n) search, insertion "
                    "and deletion."
                )
            }
        ]
    },

    # =================================
    # COMPUTER NETWORKS
    # =================================

    "Computer Networks": {
        "Beginner": [
            {
                "id": "network_001",
                "question": "What is a computer network?",
                "expected_keywords": [
                    "connected",
                    "computers",
                    "communication",
                    "share",
                    "resources"
                ],
                "sample_answer": (
                    "A computer network is a group of connected computers "
                    "and devices that communicate and share information "
                    "and resources."
                )
            },
            {
                "id": "network_002",
                "question": "What is an IP address?",
                "expected_keywords": [
                    "internet protocol",
                    "address",
                    "identify",
                    "device",
                    "network"
                ],
                "sample_answer": (
                    "An IP address stands for Internet Protocol address. "
                    "It is a numerical address used to identify a device "
                    "on a network and help route communication."
                )
            }
        ],

        "Intermediate": [
            {
                "id": "network_int_001",
                "question": "What is the difference between TCP and UDP?",
                "expected_keywords": [
                    "TCP",
                    "UDP",
                    "connection oriented",
                    "connectionless",
                    "reliable",
                    "speed",
                    "error checking"
                ],
                "sample_answer": (
                    "TCP is a connection-oriented protocol that provides "
                    "reliable data delivery and error checking. UDP is a "
                    "connectionless protocol that has lower overhead and "
                    "is often faster, but it does not guarantee delivery."
                )
            },
            {
                "id": "network_int_002",
                "question": "What is the difference between HTTP and HTTPS?",
                "expected_keywords": [
                    "HTTP",
                    "HTTPS",
                    "secure",
                    "encryption",
                    "SSL",
                    "TLS",
                    "communication"
                ],
                "sample_answer": (
                    "HTTP is a protocol used for communication between "
                    "web browsers and servers. HTTPS is the secure version "
                    "of HTTP. It uses TLS encryption to protect data "
                    "during communication."
                )
            }
        ],

        "Advanced": [
            {
                "id": "network_adv_001",
                "question": "Explain the TCP three-way handshake.",
                "expected_keywords": [
                    "TCP",
                    "three way handshake",
                    "SYN",
                    "SYN ACK",
                    "ACK",
                    "connection",
                    "sequence number"
                ],
                "sample_answer": (
                    "The TCP three-way handshake establishes a connection. "
                    "The client sends SYN, the server replies with SYN-ACK, "
                    "and the client responds with ACK. This synchronizes "
                    "sequence numbers and confirms that both sides are ready "
                    "to communicate."
                )
            },
            {
                "id": "network_adv_002",
                "question": "What is the difference between IPv4 and IPv6?",
                "expected_keywords": [
                    "IPv4",
                    "IPv6",
                    "32 bit",
                    "128 bit",
                    "address space",
                    "address"
                ],
                "sample_answer": (
                    "IPv4 uses 32-bit addresses, usually written in dotted "
                    "decimal notation. IPv6 uses 128-bit addresses, written "
                    "in hexadecimal groups, and provides a much larger "
                    "address space. IPv6 also includes improvements to "
                    "address configuration and protocol design."
                )
            },
            {
                "id": "network_adv_003",
                "question": "Explain DNS resolution when a user opens a website.",
                "expected_keywords": [
                    "DNS",
                    "domain name",
                    "IP address",
                    "resolver",
                    "recursive",
                    "authoritative",
                    "cache"
                ],
                "sample_answer": (
                    "DNS resolution translates a domain name into an IP "
                    "address. A resolver checks its cache and, if needed, "
                    "queries DNS servers such as root, top-level domain "
                    "and authoritative servers. The resulting address "
                    "is returned and may be cached."
                )
            },
            {
                "id": "network_adv_004",
                "question": "What is the difference between a router, switch and hub?",
                "expected_keywords": [
                    "router",
                    "switch",
                    "hub",
                    "network layer",
                    "data link layer",
                    "MAC address",
                    "IP address",
                    "broadcast"
                ],
                "sample_answer": (
                    "A hub repeats incoming signals to all ports. A switch "
                    "forwards frames within a local network using MAC "
                    "addresses. A router connects different networks and "
                    "forwards packets using IP addresses. Their exact "
                    "capabilities vary by device."
                )
            },
            {
                "id": "network_adv_005",
                "question": "What is a VPN and how does it protect network traffic?",
                "expected_keywords": [
                    "VPN",
                    "virtual private network",
                    "encrypted tunnel",
                    "encryption",
                    "authentication",
                    "traffic",
                    "network"
                ],
                "sample_answer": (
                    "A virtual private network creates an encrypted tunnel "
                    "between a device and a VPN endpoint. It can protect "
                    "traffic from being read on an untrusted network and "
                    "can provide secure access to private networks. "
                    "Protection depends on the VPN protocol and configuration."
                )
            }
        ]
    }
}


# ==========================================
# GET QUESTIONS
# ==========================================

def get_questions(category, difficulty="Beginner"):
    """
    Return questions for the selected category
    and difficulty.
    """
    return INTERVIEW_QUESTIONS.get(category, {}).get(difficulty, [])
