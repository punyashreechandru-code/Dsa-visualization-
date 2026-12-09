export type LearningSectionId = 'programming' | 'data-structures' | 'algorithms' | 'computer-science';

export interface LearningTopic {
  id: string;
  section: LearningSectionId;
  title: string;
  summary: string;
  keyPoints: string[];
  complexityNote: string;
  exampleCode: string;
  exampleLanguage: 'python' | 'javascript' | 'c';
  visualDiagram: 'variable-box' | 'loop-cycle' | 'array-slots' | 'linked-nodes' | 'stack-lifo' | 'queue-fifo' | 'tree-hierarchy' | 'graph-network' | 'hash-buckets' | 'big-o-scale' | 'recursion-stack';
}

export const LEARNING_TOPICS: LearningTopic[] = [
  // Programming
  {
    id: 'variables',
    section: 'programming',
    title: 'Variables & Memory Binding',
    summary: 'A variable associates a symbolic name with a value stored in memory so programs can read, update, and pass state.',
    keyPoints: [
      'Choose descriptive names that reflect domain meaning (e.g., student_score instead of x).',
      'Static languages (C, Java, Rust) bind types at compile time; dynamic languages (Python, JS) bind types at runtime.',
      'Reassigning or mutating shared references can cause side effects if multiple variables point to the same object.'
    ],
    complexityNote: 'Declaring or reading a scalar variable runs in O(1) constant time and O(1) space.',
    exampleLanguage: 'python',
    exampleCode: `student_name = "Ananya"
credits = 24
gpa = 8.92
is_enrolled = True`,
    visualDiagram: 'variable-box'
  },
  {
    id: 'data-types',
    section: 'programming',
    title: 'Primitive & Composite Data Types',
    summary: 'Data types define what values a variable can hold (integers, floats, booleans, strings, or structured collections) and which operations are valid.',
    keyPoints: [
      'Integers represent exact whole numbers; floating-point numbers approximate real decimals (watch out for 0.1 + 0.2 precision quirks).',
      'Booleans (true/false) drive branching and loop termination conditions.',
      'Composite types (arrays, structs, objects) group multiple fields into a single unit.'
    ],
    complexityNote: 'Primitive sizes are fixed (typically 1–8 bytes); composite types scale with element count O(n).',
    exampleLanguage: 'c',
    exampleCode: `int count = 42;
double average = 87.5;
char grade = 'A';
int scores[3] = {85, 90, 88};`,
    visualDiagram: 'variable-box'
  },
  {
    id: 'conditionals',
    section: 'programming',
    title: 'Conditional Statements (Branching)',
    summary: 'Conditionals evaluate boolean expressions to steer program execution down mutually exclusive paths.',
    keyPoints: [
      'Order mutually exclusive branches from most specific to most general in if / elif / else chains.',
      'Avoid accidental assignment (=) inside conditions where equality (== or ===) was intended.',
      'Keep nesting shallow by using early returns when validating edge cases.'
    ],
    complexityNote: 'Evaluating a boolean condition takes O(1) time (unless it calls an expensive helper function).',
    exampleLanguage: 'javascript',
    exampleCode: `function classifyScore(score) {
  if (score >= 90) return "Distinction";
  if (score >= 60) return "Pass";
  return "Needs Review";
}`,
    visualDiagram: 'loop-cycle'
  },
  {
    id: 'loops',
    section: 'programming',
    title: 'Loops & Iteration Control',
    summary: 'Loops repeat a block of logic across a range, collection, or condition until a termination invariant is satisfied.',
    keyPoints: [
      'Use for loops when iteration bounds or collection elements are known ahead of time.',
      'Use while loops when termination depends on dynamic state (e.g., two pointers converging).',
      'Ensure the loop variable always progresses toward the stopping condition to avoid infinite loops.'
    ],
    complexityNote: 'A single loop over n items takes O(n) time; nesting k independent loops of size n multiplies to O(n^k).',
    exampleLanguage: 'python',
    exampleCode: `total = 0
for value in [10, 20, 30, 40]:
    total += value
print("Total:", total)`,
    visualDiagram: 'loop-cycle'
  },
  {
    id: 'functions',
    section: 'programming',
    title: 'Functions & Modularity',
    summary: 'Functions encapsulate a reusable task behind parameters and a return value, making programs easier to test and reason about.',
    keyPoints: [
      'Pure functions depend only on their inputs and produce no hidden side effects.',
      'Parameters act as local variables initialized by the caller’s arguments.',
      'Breaking large procedures into small focused functions lowers cyclomatic complexity.'
    ],
    complexityNote: 'Each active function call occupies one frame on the call stack until it returns.',
    exampleLanguage: 'python',
    exampleCode: `def calculate_mean(values):
    if not values:
        return 0.0
    return sum(values) / len(values)`,
    visualDiagram: 'recursion-stack'
  },
  {
    id: 'pointers',
    section: 'programming',
    title: 'Pointers & References',
    summary: 'A pointer stores the memory address of another variable rather than a direct copy of its data, enabling in-place updates and linked structures.',
    keyPoints: [
      'Dereferencing a pointer (*ptr) reads or writes the value located at that memory address.',
      'Always check for NULL / nullptr before dereferencing to prevent segmentation faults.',
      'Languages like Java, Python, and JS hide raw pointer arithmetic behind object references.'
    ],
    complexityNote: 'Passing a pointer or reference takes O(1) space instead of copying an entire O(n) structure.',
    exampleLanguage: 'c',
    exampleCode: `int x = 25;
int *ptr = &x;
*ptr = 40; // updates x in place`,
    visualDiagram: 'linked-nodes'
  },
  {
    id: 'prog-arrays',
    section: 'programming',
    title: 'Arrays & Contiguous Indexing',
    summary: 'Arrays store elements of uniform size side-by-side in memory so any index can be reached instantly by offset arithmetic.',
    keyPoints: [
      'Zero-based indexing computes address = base + (index * element_size).',
      'Out-of-bounds reads corrupt memory in C/C++ or throw exceptions in managed languages.',
      'Dynamic arrays (Python list, C++ vector) double capacity occasionally to preserve O(1) amortized append.'
    ],
    complexityNote: 'Random access arr[i] is O(1); inserting or deleting in the middle requires shifting O(n) elements.',
    exampleLanguage: 'python',
    exampleCode: `nums = [12, 24, 36, 48]
third = nums[2] # O(1) lookup -> 36`,
    visualDiagram: 'array-slots'
  },
  {
    id: 'prog-recursion',
    section: 'programming',
    title: 'Recursion & Base Cases',
    summary: 'Recursion solves a problem by reducing it to smaller instances of itself until reaching a trivial base case.',
    keyPoints: [
      'Every recursive function needs at least one base case that returns without recursing.',
      'Each recursive call pushes a new stack frame; missing base cases trigger Stack Overflow.',
      'Tree traversals and divide-and-conquer algorithms express naturally via recursion.'
    ],
    complexityNote: 'Depth d recursion uses O(d) call-stack space; branching k times per level can grow to O(k^d) time.',
    exampleLanguage: 'python',
    exampleCode: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
    visualDiagram: 'recursion-stack'
  },

  // Data Structures
  {
    id: 'ds-arrays',
    section: 'data-structures',
    title: 'Arrays',
    summary: 'Contiguous indexed sequence supporting constant-time random access and cache-friendly sequential scans.',
    keyPoints: [
      'Access by index: O(1).',
      'Append at end (dynamic array): O(1) amortized.',
      'Insert/Delete at arbitrary index: O(n) due to element shifting.'
    ],
    complexityNote: 'Space: O(n). Best when reads by index dominate over middle insertions.',
    exampleLanguage: 'javascript',
    exampleCode: `const arr = [10, 20, 30, 40];
arr.splice(2, 0, 25); // shifts 30 and 40 right`,
    visualDiagram: 'array-slots'
  },
  {
    id: 'ds-linked-lists',
    section: 'data-structures',
    title: 'Linked Lists',
    summary: 'Chain of nodes where each node stores a value and a pointer/reference to the next node in sequence.',
    keyPoints: [
      'Insert or delete at head takes O(1) time without shifting elements.',
      'Finding an element by position or value requires O(n) sequential traversal.',
      'Doubly linked lists maintain both next and prev pointers for O(1) tail removal.'
    ],
    complexityNote: 'Space: O(n) plus pointer overhead per node.',
    exampleLanguage: 'python',
    exampleCode: `class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node`,
    visualDiagram: 'linked-nodes'
  },
  {
    id: 'ds-stacks',
    section: 'data-structures',
    title: 'Stacks (LIFO)',
    summary: 'Last-In, First-Out container where elements are pushed onto and popped from the same top end.',
    keyPoints: [
      'Powers function call stacks, undo/redo history, and bracket-matching parsers.',
      'Push, Pop, and Peek all execute in O(1) time.',
      'Attempting to pop an empty stack is a stack underflow.'
    ],
    complexityNote: 'Space: O(n). All core operations run in O(1).',
    exampleLanguage: 'python',
    exampleCode: `stack = []
stack.append("A")
stack.append("B")
top = stack.pop() # "B"`,
    visualDiagram: 'stack-lifo'
  },
  {
    id: 'ds-queues',
    section: 'data-structures',
    title: 'Queues (FIFO)',
    summary: 'First-In, First-Out structure where items enter at the rear and exit from the front in arrival order.',
    keyPoints: [
      'Essential for Breadth-First Search (BFS), task scheduling, and print/IO buffers.',
      'Use a circular buffer or linked queue (collections.deque) so dequeue stays O(1).',
      'Removing index 0 of a plain array costs O(n) because all remaining elements shift.'
    ],
    complexityNote: 'Space: O(n). Enqueue and Dequeue are O(1) with a deque or linked queue.',
    exampleLanguage: 'javascript',
    exampleCode: `const queue = [];
queue.push("Job 1");
queue.push("Job 2");
const nextJob = queue.shift(); // "Job 1"`,
    visualDiagram: 'queue-fifo'
  },
  {
    id: 'ds-trees',
    section: 'data-structures',
    title: 'Trees & Binary Search Trees',
    summary: 'Hierarchical acyclic structure of parent-child nodes; a BST keeps smaller keys left and larger keys right.',
    keyPoints: [
      'Inorder traversal (Left, Root, Right) visits BST keys in ascending sorted order.',
      'Preorder captures tree structure; Postorder deletes children before parents.',
      'Balanced BSTs maintain height O(log n); skewed trees degrade to O(n).'
    ],
    complexityNote: 'Balanced BST search/insert: O(log n) time, O(h) recursion stack space.',
    exampleLanguage: 'python',
    exampleCode: `def inorder(node):
    if not node:
        return
    inorder(node.left)
    print(node.val)
    inorder(node.right)`,
    visualDiagram: 'tree-hierarchy'
  },
  {
    id: 'ds-graphs',
    section: 'data-structures',
    title: 'Graphs',
    summary: 'Network of vertices (nodes) connected by edges, modeling maps, dependencies, social networks, and state transitions.',
    keyPoints: [
      'Adjacency lists store only existing edges: O(V + E) space, ideal for sparse graphs.',
      'Adjacency matrices use O(V²) space and answer "is u connected to v?" in O(1).',
      'Always track a visited set during traversal to avoid infinite loops around cycles.'
    ],
    complexityNote: 'BFS and DFS both visit every reachable vertex and edge once: O(V + E) time.',
    exampleLanguage: 'python',
    exampleCode: `graph = {
    "A": ["B", "C"],
    "B": ["D"],
    "C": ["D"],
    "D": []
}`,
    visualDiagram: 'graph-network'
  },
  {
    id: 'ds-hash-tables',
    section: 'data-structures',
    title: 'Hash Tables',
    summary: 'Maps keys to array buckets using a hash function for average constant-time lookups, insertions, and deletions.',
    keyPoints: [
      'Collisions (two keys mapping to one bucket) are resolved via chaining or open addressing.',
      'Load factor = entries / buckets; resizing keeps chains short.',
      'Ordering is generally not sorted like a BST, trading range queries for O(1) exact lookup.'
    ],
    complexityNote: 'Average lookup/insert: O(1); worst-case with severe collisions: O(n).',
    exampleLanguage: 'python',
    exampleCode: `freq = {}
for ch in "codelens":
    freq[ch] = freq.get(ch, 0) + 1`,
    visualDiagram: 'hash-buckets'
  },

  // Algorithms
  {
    id: 'alg-searching',
    section: 'algorithms',
    title: 'Searching Algorithms',
    summary: 'Locating a target value within a dataset—either sequentially (Linear Search) or by halving sorted ranges (Binary Search).',
    keyPoints: [
      'Linear Search works on unsorted data in O(n) comparisons.',
      'Binary Search requires sorted order and eliminates half the remaining items per step in O(log n).',
      'For 1,000,000 sorted items, Binary Search needs at most ~20 comparisons.'
    ],
    complexityNote: 'Linear: O(n) time, O(1) space. Binary: O(log n) time, O(1) iterative space.',
    exampleLanguage: 'python',
    exampleCode: `mid = (low + high) // 2
if arr[mid] == target:
    return mid`,
    visualDiagram: 'array-slots'
  },
  {
    id: 'alg-sorting',
    section: 'algorithms',
    title: 'Sorting Algorithms',
    summary: 'Arranging elements in a defined order. Simple quadratic sorts teach invariants, while divide-and-conquer sorts scale to large data.',
    keyPoints: [
      'Bubble, Selection, and Insertion Sort run in O(n²) worst-case and sort in-place with O(1) extra space.',
      'Insertion Sort approaches O(n) on nearly sorted inputs.',
      'Merge Sort and Quicksort achieve O(n log n) average performance.'
    ],
    complexityNote: 'Comparison-based sorting has a theoretical lower bound of Omega(n log n).',
    exampleLanguage: 'python',
    exampleCode: `for i in range(1, len(arr)):
    key = arr[i]
    j = i - 1
    while j >= 0 and arr[j] > key:
        arr[j + 1] = arr[j]
        j -= 1
    arr[j + 1] = key`,
    visualDiagram: 'array-slots'
  },
  {
    id: 'alg-traversal',
    section: 'algorithms',
    title: 'Tree & Graph Traversal (BFS / DFS)',
    summary: 'Systematic strategies for visiting every reachable node in a tree or graph without missing nodes or looping forever.',
    keyPoints: [
      'BFS uses a Queue to explore neighbors level-by-level and finds shortest unweighted paths.',
      'DFS uses a Stack (or recursion) to explore as deep as possible before backtracking.',
      'Trees use Inorder, Preorder, and Postorder DFS variants.'
    ],
    complexityNote: 'Time: O(V + E). Space: O(V) for visited tracking and queue/stack frontier.',
    exampleLanguage: 'python',
    exampleCode: `from collections import deque
queue = deque([start])
visited = {start}`,
    visualDiagram: 'graph-network'
  },
  {
    id: 'alg-recursion',
    section: 'algorithms',
    title: 'Recursive Problem Solving & Memoization',
    summary: 'Decomposing overlapping or self-similar problems into recursive subproblems, and caching repeated subresults when needed.',
    keyPoints: [
      'Naive Fibonacci recomputes identical subtrees, leading to O(2^n) calls.',
      'Adding memoization (top-down DP) reduces Fibonacci from O(2^n) to O(n).',
      'Divide-and-conquer splits inputs into disjoint halves (e.g., Merge Sort).'
    ],
    complexityNote: 'Always analyze both branching factor and call-stack depth.',
    exampleLanguage: 'python',
    exampleCode: `memo = {0: 0, 1: 1}
def fib(n):
    if n not in memo:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]`,
    visualDiagram: 'recursion-stack'
  },

  // Computer Science
  {
    id: 'cs-time-complexity',
    section: 'computer-science',
    title: 'Time Complexity',
    summary: 'Measures how the number of elementary operations grows relative to input size n, independent of CPU speed or hardware.',
    keyPoints: [
      'Count dominant loops, recursive branching, and expensive library calls.',
      'Drop constant multipliers (2n becomes O(n)) and lower-order terms (n² + n becomes O(n²)).',
      'Distinguish best-case, average-case, and worst-case inputs.'
    ],
    complexityNote: 'At n = 10,000: O(log n) ≈ 14 ops, O(n) = 10,000 ops, O(n²) = 100,000,000 ops.',
    exampleLanguage: 'python',
    exampleCode: `# O(n) + O(n^2) simplifies to O(n^2)
for x in arr:
    pass
for i in arr:
    for j in arr:
        pass`,
    visualDiagram: 'big-o-scale'
  },
  {
    id: 'cs-space-complexity',
    section: 'computer-science',
    title: 'Space Complexity',
    summary: 'Quantifies the auxiliary working memory an algorithm allocates (arrays, hash maps, recursion frames) as input size n grows.',
    keyPoints: [
      'In-place algorithms modify the input directly using O(1) extra space.',
      'Copying an array or storing a visited set uses O(n) auxiliary space.',
      'Recursive functions consume O(depth) stack space even without creating new arrays.'
    ],
    complexityNote: 'Often traded against time complexity (e.g., Hash Map turns O(n²) search into O(n) time at O(n) space).',
    exampleLanguage: 'javascript',
    exampleCode: `// O(1) auxiliary space: only two index pointers
let left = 0, right = arr.length - 1;`,
    visualDiagram: 'big-o-scale'
  },
  {
    id: 'cs-big-o',
    section: 'computer-science',
    title: 'Big O Notation',
    summary: 'Asymptotic upper-bound notation describing the worst-case growth rate of an algorithm as input size n approaches infinity.',
    keyPoints: [
      'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2^n).',
      'Helps compare algorithms before benchmarking on massive datasets.',
      'For very small inputs (n < 20), constant factors and cache locality can outweigh asymptotic Big O.'
    ],
    complexityNote: 'Static pattern recognition estimates Big O from control structures, not runtime profiling.',
    exampleLanguage: 'python',
    exampleCode: `# O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n)`,
    visualDiagram: 'big-o-scale'
  }
];
