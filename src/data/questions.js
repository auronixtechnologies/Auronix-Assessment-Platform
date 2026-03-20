export const codingQuestions = {
  easy: {
    id: 2,
    title: "Palindrome Check (Two Pointers)",
    description: "Given a string s, check whether it is a palindrome using two pointers.",
    timeLimit: 60 * 60, // 60 mins
    starterCode: `def is_palindrome(s):\n    # Write your code here using two pointers\n    pass\n`,
    testCases: [
      { input: `"madam"`, expected: "True" },
      { input: `"racecar"`, expected: "True" },
      { input: `"hello"`, expected: "False" },
      { input: `"a"`, expected: "True" },
      { input: `""`, expected: "True" }
    ],
    testCodeTemplate: (userCode) => `
${userCode}

print(is_palindrome("madam"))
print(is_palindrome("racecar"))
print(is_palindrome("hello"))
print(is_palindrome("a"))
print(is_palindrome(""))
`
  },
  medium: {
    id: 3,
    title: "Two Sum (Sorted Array)",
    description: "Given a sorted array, find two indices such that arr[i] + arr[j] = target. Return indices.",
    timeLimit: 60 * 60, // 60 mins
    starterCode: `def two_sum(arr, target):\n    # Write your code here using two pointers\n    pass\n`,
    testCases: [
      { input: `[1,2,3,4,6], 6`, expected: "(1, 3)" },
      { input: `[2,3,4], 6`, expected: "(0, 2)" },
      { input: `[1,2,3], 7`, expected: "-1" },
      { input: `[-1,0,1,2], 1`, expected: "(0, 3)" },
      { input: `[1,1,3,4], 2`, expected: "(0, 1)" }
    ],
    testCodeTemplate: (userCode) => `
${userCode}

print(two_sum([1,2,3,4,6], 6))
print(two_sum([2,3,4], 6))
print(two_sum([1,2,3], 7))
print(two_sum([-1,0,1,2], 1))
print(two_sum([1,1,3,4], 2))
`
  }
};
