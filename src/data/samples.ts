import type { SampleProgram } from '../types/codelens';

export const SAMPLE_PROGRAMS: SampleProgram[] = [
  {
    id: 'py-binary-search',
    title: 'Binary Search (Iterative)',
    language: 'python',
    level: 'Intermediate',
    category: 'Searching',
    description: 'Searches a sorted list in logarithmic time by halving the search interval each iteration.',
    expectedComplexity: 'O(log n)',
    code: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1

    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1

    return -1

sorted_nums = [3, 9, 14, 21, 28, 35, 44, 52]
print(binary_search(sorted_nums, 28))`
  },
  {
    id: 'py-bubble-sort',
    title: 'Bubble Sort with Early Exit',
    language: 'python',
    level: 'Beginner',
    category: 'Sorting',
    description: 'Repeatedly compares adjacent elements and swaps out-of-order pairs using nested loops.',
    expectedComplexity: 'O(n²)',
    code: `def bubble_sort(items):
    n = len(items)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if items[j] > items[j + 1]:
                items[j], items[j + 1] = items[j + 1], items[j]
                swapped = True
        if not swapped:
            break
    return items

scores = [42, 17, 8, 91, 23, 5]
print(bubble_sort(scores))`
  },
  {
    id: 'py-fib-rec',
    title: 'Recursive Fibonacci (Exponential)',
    language: 'python',
    level: 'Intermediate',
    category: 'Recursion',
    description: 'Classic two-branch recursive Fibonacci demonstrating O(2^n) branching without memoization.',
    expectedComplexity: 'O(2^n)',
    code: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

for term in range(7):
    print(fibonacci(term))`
  },
  {
    id: 'py-buggy-practice',
    title: 'Bug Hunt: Common Python Mistakes',
    language: 'python',
    level: 'Beginner',
    category: 'Basics',
    description: 'Intentional sample with mutable default list, bare except, and unused variable for testing the analyzer.',
    expectedComplexity: 'O(n)',
    code: `def append_item(value, bucket=[]):
    unused_flag = True
    try:
        bucket.append(value)
    except:
        pass
    return bucket

print(append_item(10))`
  },
  {
    id: 'c-insertion-sort',
    title: 'Insertion Sort in C',
    language: 'c',
    level: 'Beginner',
    category: 'Sorting',
    description: 'Builds a sorted prefix one element at a time by shifting larger elements rightward.',
    expectedComplexity: 'O(n²)',
    code: `#include <stdio.h>

void insertionSort(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}

int main() {
    int values[] = {19, 7, 24, 3, 15};
    insertionSort(values, 5);
    return 0;
}`
  },
  {
    id: 'c-linear-search',
    title: 'Linear Search in C',
    language: 'c',
    level: 'Beginner',
    category: 'Searching',
    description: 'Scans an array sequentially from index 0 until the target value is found.',
    expectedComplexity: 'O(n)',
    code: `#include <stdio.h>

int linearSearch(int arr[], int n, int target) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}

int main() {
    int nums[] = {8, 14, 2, 31, 19};
    int idx = linearSearch(nums, 5, 31);
    printf("Index: %d\\n", idx);
    return 0;
}`
  },
  {
    id: 'cpp-merge-sort',
    title: 'Merge Sort (Divide & Conquer)',
    language: 'cpp',
    level: 'Intermediate',
    category: 'Sorting',
    description: 'Recursively splits a vector in half and merges sorted subarrays in O(n log n) time.',
    expectedComplexity: 'O(n log n)',
    code: `#include <vector>

void merge(std::vector<int>& arr, int left, int mid, int right) {
    std::vector<int> temp;
    int i = left;
    int j = mid + 1;
    while (i <= mid && j <= right) {
        if (arr[i] <= arr[j]) {
            temp.push_back(arr[i++]);
        } else {
            temp.push_back(arr[j++]);
        }
    }
    while (i <= mid) temp.push_back(arr[i++]);
    while (j <= right) temp.push_back(arr[j++]);
    for (int k = 0; k < static_cast<int>(temp.size()); ++k) {
        arr[left + k] = temp[k];
    }
}

void mergeSort(std::vector<int>& arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}`
  },
  {
    id: 'java-stack-array',
    title: 'Array-Backed Stack Class',
    language: 'java',
    level: 'Beginner',
    category: 'Data Structures',
    description: 'Implements push, pop, and peek LIFO operations using a fixed-capacity integer array.',
    expectedComplexity: 'O(1)',
    code: `public class ArrayStack {
    private int[] data;
    private int top = -1;

    public ArrayStack(int capacity) {
        data = new int[capacity];
    }

    public void push(int value) {
        if (top == data.length - 1) {
            throw new IllegalStateException("Stack overflow");
        }
        data[++top] = value;
    }

    public int pop() {
        if (top < 0) {
            throw new IllegalStateException("Stack underflow");
        }
        return data[top--];
    }

    public int peek() {
        return data[top];
    }
}`
  },
  {
    id: 'js-two-sum',
    title: 'Two Sum with Hash Map',
    language: 'javascript',
    level: 'Beginner',
    category: 'Algorithms',
    description: 'Finds two indices adding up to a target in linear O(n) time using a Map lookup.',
    expectedComplexity: 'O(n)',
    code: `function twoSum(nums, target) {
  const seen = new Map();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }

  return [];
}

const result = twoSum([2, 7, 11, 15], 9);`
  },
  {
    id: 'js-matrix-mult',
    title: 'Matrix Multiplication (Triple Nested Loop)',
    language: 'javascript',
    level: 'Intermediate',
    category: 'Algorithms',
    description: 'Standard three-level nested loop computing the product of two square matrices in O(n³).',
    expectedComplexity: 'O(n³)',
    code: `function multiplyMatrices(a, b) {
  const n = a.length;
  const result = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        result[i][j] += a[i][k] * b[k][j];
      }
    }
  }
  return result;
}`
  },
  {
    id: 'ts-bst-insert',
    title: 'Binary Search Tree Node & Insertion',
    language: 'typescript',
    level: 'Intermediate',
    category: 'Data Structures',
    description: 'Typed BST node structure with recursive insertion maintaining the BST ordering invariant.',
    expectedComplexity: 'O(log n)',
    code: `interface TreeNode {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

function insertNode(root: TreeNode | null, value: number): TreeNode {
  if (root === null) {
    return { value, left: null, right: null };
  }
  if (value < root.value) {
    root.left = insertNode(root.left, value);
  } else if (value > root.value) {
    root.right = insertNode(root.right, value);
  }
  return root;
}`
  },
  {
    id: 'cs-selection-sort',
    title: 'Selection Sort in C#',
    language: 'csharp',
    level: 'Beginner',
    category: 'Sorting',
    description: 'Selects the smallest remaining element on each pass and swaps it into position.',
    expectedComplexity: 'O(n²)',
    code: `using System;

public class SelectionSort {
    public static void Sort(int[] arr) {
        for (int i = 0; i < arr.Length - 1; i++) {
            int minIndex = i;
            for (int j = i + 1; j < arr.Length; j++) {
                if (arr[j] < arr[minIndex]) {
                    minIndex = j;
                }
            }
            int temp = arr[minIndex];
            arr[minIndex] = arr[i];
            arr[i] = temp;
        }
    }
}`
  },
  {
    id: 'php-factorial',
    title: 'Recursive Factorial in PHP',
    language: 'php',
    level: 'Beginner',
    category: 'Recursion',
    description: 'Computes n! using linear recursion with a base case at n <= 1.',
    expectedComplexity: 'O(n)',
    code: `<?php
function factorial($n) {
    if ($n <= 1) {
        return 1;
    }
    return $n * factorial($n - 1);
}

$result = factorial(6);
echo "6! = " . $result;
?>`
  },
  {
    id: 'go-bfs-adj',
    title: 'Breadth-First Search Queue in Go',
    language: 'go',
    level: 'Intermediate',
    category: 'Algorithms',
    description: 'Traverses an adjacency-list graph level-by-level using a slice-backed FIFO queue.',
    expectedComplexity: 'O(n)',
    code: `package main

func bfs(graph map[int][]int, start int) []int {
    visited := map[int]bool{start: true}
    queue := []int{start}
    order := []int{}

    for len(queue) > 0 {
        node := queue[0]
        queue = queue[1:]
        order = append(order, node)

        for _, neighbor := range graph[node] {
            if !visited[neighbor] {
                visited[neighbor] = true
                queue = append(queue, neighbor)
            }
        }
    }
    return order
}`
  },
  {
    id: 'rust-binary-search',
    title: 'Binary Search in Rust',
    language: 'rust',
    level: 'Intermediate',
    category: 'Searching',
    description: 'Safe slice binary search returning an Option index with no out-of-bounds indexing.',
    expectedComplexity: 'O(log n)',
    code: `fn binary_search(nums: &[i32], target: i32) -> Option<usize> {
    let mut low: usize = 0;
    let mut high: usize = nums.len();

    while low < high {
        let mid = low + (high - low) / 2;
        if nums[mid] == target {
            return Some(mid);
        } else if nums[mid] < target {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    None
}`
  },
  {
    id: 'kotlin-linked-list',
    title: 'Singly Linked List Traversal in Kotlin',
    language: 'kotlin',
    level: 'Beginner',
    category: 'Data Structures',
    description: 'Defines a generic Node class and counts elements by following next pointers.',
    expectedComplexity: 'O(n)',
    code: `class Node(val value: Int, var next: Node? = null)

fun countNodes(head: Node?): Int {
    var count = 0
    var current = head
    while (current != null) {
        count++
        current = current.next
    }
    return count
}`
  },
  {
    id: 'swift-max-subarray',
    title: 'Kadane Maximum Subarray in Swift',
    language: 'swift',
    level: 'Intermediate',
    category: 'Algorithms',
    description: 'Finds the maximum contiguous subarray sum in a single linear pass.',
    expectedComplexity: 'O(n)',
    code: `func maxSubArray(_ nums: [Int]) -> Int {
    var currentSum = nums[0]
    var bestSum = nums[0]

    for i in 1..<nums.count {
        currentSum = max(nums[i], currentSum + nums[i])
        bestSum = max(bestSum, currentSum)
    }
    return bestSum
}`
  },
  {
    id: 'ruby-palindrome',
    title: 'Two-Pointer Palindrome Check in Ruby',
    language: 'ruby',
    level: 'Beginner',
    category: 'Basics',
    description: 'Compares characters inward from both ends using a two-pointer loop.',
    expectedComplexity: 'O(n)',
    code: `def palindrome?(word)
  left = 0
  right = word.length - 1

  while left < right
    return false if word[left] != word[right]
    left += 1
    right -= 1
  end

  true
end

puts palindrome?("radar")`
  },
  {
    id: 'sql-student-grades',
    title: 'Student Course Averages Query',
    language: 'sql',
    level: 'Beginner',
    category: 'Databases',
    description: 'Aggregates student exam scores using INNER JOIN, GROUP BY, and HAVING filters.',
    expectedComplexity: 'O(n log n)',
    code: `SELECT
    s.student_id,
    s.full_name,
    COUNT(g.course_id) AS courses_taken,
    AVG(g.score) AS gpa_average
FROM students s
INNER JOIN grades g
    ON s.student_id = g.student_id
WHERE g.term = 'Spring-2026'
GROUP BY s.student_id, s.full_name
HAVING AVG(g.score) >= 75
ORDER BY gpa_average DESC;`
  },
  {
    id: 'sql-unsafe-check',
    title: 'SQL Audit Sample (Missing WHERE & SELECT *)',
    language: 'sql',
    level: 'Beginner',
    category: 'Databases',
    description: 'Demonstrates SQL static warnings for SELECT * and UPDATE without a WHERE filter.',
    expectedComplexity: 'O(n)',
    code: `SELECT * FROM enrollments;

UPDATE enrollments
SET status = 'reviewed';`
  }
];
