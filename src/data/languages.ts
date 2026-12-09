import type { LanguageConfig, SupportedLanguage } from '../types/codelens';

export const LANGUAGES: Record<SupportedLanguage, LanguageConfig> = {
  python: {
    id: 'python',
    name: 'Python',
    extension: 'py',
    paradigm: 'Multi-paradigm · Dynamic',
    commentSingle: '#',
    usesBraces: false,
    usesSemicolons: false,
    indentationSignificant: true,
    analysisSupport: 'Lexical tokenizer, indentation & colon validator, bracket/string matcher, pattern-based bug & complexity heuristics.',
    heuristicNotes: 'Type errors and runtime exceptions cannot be verified without execution. Static checks cover structure, indentation, mutable defaults, bare excepts, and loop/recursion complexity.',
    executionNote: 'Optional browser-sandboxed WebAssembly Python (Pyodide) runtime is available when online; static analysis always runs locally.',
    starterCode: `def binary_search(arr, target):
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

numbers = [4, 11, 18, 25, 37, 42, 58, 63]
index = binary_search(numbers, 37)
print("Target found at index:", index)`
  },
  c: {
    id: 'c',
    name: 'C',
    extension: 'c',
    paradigm: 'Procedural · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: true,
    analysisSupport: 'Lexical C tokenizer, brace/paren/string matcher, unsafe function & assignment-in-condition checks, loop complexity heuristics.',
    heuristicNotes: 'Pointer arithmetic, preprocessor macros, and header linking require a full C compiler (GCC/Clang). Static checks inspect braces, statements, and common C pitfalls.',
    executionNote: 'Static analysis and visualization only. No native C compiler is attached in the browser.',
    starterCode: `#include <stdio.h>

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
    int data[] = {29, 10, 14, 37, 13};
    int n = 5;
    insertionSort(data, n);
    for (int i = 0; i < n; i++) {
        printf("%d ", data[i]);
    }
    return 0;
}`
  },
  cpp: {
    id: 'cpp',
    name: 'C++',
    extension: 'cpp',
    paradigm: 'Multi-paradigm · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: true,
    analysisSupport: 'Lexical C++ tokenizer, brace/bracket/string balance, STL & namespace quality rules, loop/recursion complexity heuristics.',
    heuristicNotes: 'Template instantiation and overload resolution require a C++ compiler. Static checks evaluate syntax balance, loop nesting, and common C++ style patterns.',
    executionNote: 'Static analysis and visualization only. No native C++ compiler is connected in the browser.',
    starterCode: `#include <iostream>
#include <vector>

int linearSearch(const std::vector<int>& nums, int target) {
    for (size_t i = 0; i < nums.size(); ++i) {
        if (nums[i] == target) {
            return static_cast<int>(i);
        }
    }
    return -1;
}

int main() {
    std::vector<int> values = {12, 45, 7, 23, 56, 19};
    int pos = linearSearch(values, 23);
    std::cout << "Found at index: " << pos << std::endl;
    return 0;
}`
  },
  java: {
    id: 'java',
    name: 'Java',
    extension: 'java',
    paradigm: 'Object-Oriented · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: true,
    analysisSupport: 'Lexical Java tokenizer, class/method detection, brace & string balance, string-equality (`==` vs `.equals`) heuristics, complexity analysis.',
    heuristicNotes: 'Classpath resolution and JVM bytecode verification require `javac`. Static analysis validates structural delimiters and common Java logic bugs.',
    executionNote: 'Static analysis and visualization only. No JVM runtime is executed in the browser.',
    starterCode: `public class BubbleSort {
    public static void sort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            if (!swapped) break;
        }
    }

    public static void main(String[] args) {
        int[] scores = {64, 34, 25, 12, 22, 11, 90};
        sort(scores);
        System.out.println("Sorted array ready.");
    }
}`
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    extension: 'js',
    paradigm: 'Multi-paradigm · Dynamic',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: false,
    analysisSupport: 'Lexical JS tokenizer, template/quote string tracking, `var`/loose-equality/unused-variable checks, loop & recursion complexity.',
    heuristicNotes: 'Dynamic prototype properties and async runtime behavior are checked heuristically. Code is never passed to `eval()`.',
    executionNote: 'CodeLens intentionally avoids `eval()` for security; JavaScript is inspected statically without arbitrary code execution.',
    starterCode: `function twoSum(nums, target) {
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

const sample = [2, 7, 11, 15];
const pair = twoSum(sample, 9);`
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    extension: 'ts',
    paradigm: 'Multi-paradigm · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: false,
    analysisSupport: 'Lexical TS tokenizer, interface/function extraction, `any` usage check, delimiter balance, loop & recursion complexity.',
    heuristicNotes: 'Full structural type-checking requires the TypeScript compiler API (`tsc`). Local analysis covers syntax balance, code quality, and algorithm patterns.',
    executionNote: 'Static analysis and visualization only. No TypeScript transpile-and-execute sandbox is enabled.',
    starterCode: `interface SearchResult {
  found: boolean;
  index: number;
}

function binarySearch(items: number[], target: number): SearchResult {
  let left = 0;
  let right = items.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (items[mid] === target) {
      return { found: true, index: mid };
    }
    if (items[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return { found: false, index: -1 };
}`
  },
  csharp: {
    id: 'csharp',
    name: 'C#',
    extension: 'cs',
    paradigm: 'Object-Oriented · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: true,
    analysisSupport: 'Lexical C# tokenizer, delimiter & string matching, class/method recognition, loop & complexity heuristics.',
    heuristicNotes: '.NET type resolution and LINQ expression trees require Roslyn. Static checks validate brackets, quality metrics, and loop patterns.',
    executionNote: 'Static analysis and visualization only. No .NET runtime is connected in the browser.',
    starterCode: `using System;

public class ArrayStats {
    public static int FindMax(int[] values) {
        int maxVal = values[0];
        for (int i = 1; i < values.Length; i++) {
            if (values[i] > maxVal) {
                maxVal = values[i];
            }
        }
        return maxVal;
    }

    public static void Main() {
        int[] marks = {72, 88, 95, 64, 91};
        Console.WriteLine(FindMax(marks));
    }
}`
  },
  php: {
    id: 'php',
    name: 'PHP',
    extension: 'php',
    paradigm: 'Imperative / OOP · Dynamic',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: true,
    analysisSupport: 'Lexical PHP tokenizer (`#` and `//` comments, `$` variables), delimiter checks, loose comparison & SQL-pattern heuristics.',
    heuristicNotes: 'Server-side PHP extensions and include paths are not resolved. Checks cover syntax delimiters, variable hygiene, and complexity.',
    executionNote: 'Static analysis and visualization only. No PHP interpreter is executed.',
    starterCode: `<?php
function factorial($n) {
    if ($n <= 1) {
        return 1;
    }
    return $n * factorial($n - 1);
}

$number = 5;
echo "Factorial: " . factorial($number);
?>`
  },
  go: {
    id: 'go',
    name: 'Go',
    extension: 'go',
    paradigm: 'Concurrent · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: false,
    analysisSupport: 'Lexical Go tokenizer, `func` & `:=` declaration detection, unused variable heuristics, delimiter balance, complexity analysis.',
    heuristicNotes: 'Package imports and goroutine channel deadlocks require the `go` toolchain. Local engine inspects syntax balance, loops, and code quality.',
    executionNote: 'Static analysis and visualization only. No Go compiler is available in the browser.',
    starterCode: `package main

import "fmt"

func sumSlice(nums []int) int {
    total := 0
    for _, v := range nums {
        total += v
    }
    return total
}

func main() {
    data := []int{10, 20, 30, 40}
    fmt.Println("Sum:", sumSlice(data))
}`
  },
  rust: {
    id: 'rust',
    name: 'Rust',
    extension: 'rs',
    paradigm: 'Systems · Ownership',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: true,
    analysisSupport: 'Lexical Rust tokenizer, `fn`/`let` extraction, `.unwrap()` heuristic warning, delimiter balance, complexity analysis.',
    heuristicNotes: 'Borrow-checker and lifetime verification require `rustc`. Local static analysis checks brackets, `.unwrap()` usage, and algorithm complexity.',
    executionNote: 'Static analysis and visualization only. No `rustc` compiler is connected.',
    starterCode: `fn selection_sort(arr: &mut [i32]) {
    let n = arr.len();
    for i in 0..n {
        let mut min_idx = i;
        for j in (i + 1)..n {
            if arr[j] < arr[min_idx] {
                min_idx = j;
            }
        }
        arr.swap(i, min_idx);
    }
}

fn main() {
    let mut nums = [64, 25, 12, 22, 11];
    selection_sort(&mut nums);
    println!("{:?}", nums);
}`
  },
  kotlin: {
    id: 'kotlin',
    name: 'Kotlin',
    extension: 'kt',
    paradigm: 'Multi-paradigm · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: false,
    analysisSupport: 'Lexical Kotlin tokenizer, `fun`/`val`/`var` detection, `!!` non-null assertion warning, delimiter checks, complexity estimation.',
    heuristicNotes: 'JVM/Multiplatform type inference requires `kotlinc`. Static checks inspect delimiters, null-safety idioms, and loop complexity.',
    executionNote: 'Static analysis and visualization only. No Kotlin compiler is connected.',
    starterCode: `fun countOccurrences(items: List<Int>, target: Int): Int {
    var count = 0
    for (item in items) {
        if (item == target) {
            count++
        }
    }
    return count
}

fun main() {
    val nums = listOf(3, 7, 3, 2, 9, 3)
    println("Count: " + countOccurrences(nums, 3))
}`
  },
  swift: {
    id: 'swift',
    name: 'Swift',
    extension: 'swift',
    paradigm: 'Protocol-Oriented · Static',
    commentSingle: '//',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: true,
    usesSemicolons: false,
    analysisSupport: 'Lexical Swift tokenizer, `func`/`let`/`var` extraction, force-unwrap (`!`) heuristic notice, delimiter balance, complexity analysis.',
    heuristicNotes: 'Swift type inference and ARC checks require `swiftc`. Local analyzer covers syntax delimiters, loops, and complexity.',
    executionNote: 'Static analysis and visualization only. No Swift compiler is connected.',
    starterCode: `func fibonacci(_ n: Int) -> Int {
    if n <= 1 {
        return n
    }
    var a = 0
    var b = 1
    for _ in 2...n {
        let next = a + b
        a = b
        b = next
    }
    return b
}

print(fibonacci(8))`
  },
  ruby: {
    id: 'ruby',
    name: 'Ruby',
    extension: 'rb',
    paradigm: 'Object-Oriented · Dynamic',
    commentSingle: '#',
    usesBraces: false,
    usesSemicolons: false,
    analysisSupport: 'Lexical Ruby tokenizer, `def`/`end` block balance checker, string & delimiter matching, loop/recursion complexity heuristics.',
    heuristicNotes: 'Dynamic metaprogramming and runtime method dispatch are not evaluated. Checks validate block balance (`def`/`if`/`do` vs `end`) and patterns.',
    executionNote: 'Static analysis and visualization only. No Ruby interpreter is connected.',
    starterCode: `def palindrome?(text)
  cleaned = text.downcase
  left = 0
  right = cleaned.length - 1

  while left < right
    if cleaned[left] != cleaned[right]
      return false
    end
    left += 1
    right -= 1
  end

  true
end

puts palindrome?("level")`
  },
  sql: {
    id: 'sql',
    name: 'SQL',
    extension: 'sql',
    paradigm: 'Declarative · Relational',
    commentSingle: '--',
    commentBlockStart: '/*',
    commentBlockEnd: '*/',
    usesBraces: false,
    usesSemicolons: true,
    analysisSupport: 'SQL clause & keyword analyzer, balanced parentheses/quote checks, `SELECT *` quality warning, unsafe `DELETE`/`UPDATE` without `WHERE` check.',
    heuristicNotes: 'Schema table/column existence cannot be validated without a live database catalog. Complexity reflects full-scan vs indexed/join heuristics.',
    executionNote: 'Static SQL query inspection only. No live database engine is attached.',
    starterCode: `SELECT
    s.student_id,
    s.full_name,
    AVG(g.score) AS average_score
FROM students s
INNER JOIN grades g
    ON s.student_id = g.student_id
WHERE g.semester = 'Fall-2026'
GROUP BY s.student_id, s.full_name
HAVING AVG(g.score) >= 80
ORDER BY average_score DESC;`
  }
};

export const LANGUAGE_LIST: LanguageConfig[] = Object.values(LANGUAGES);
