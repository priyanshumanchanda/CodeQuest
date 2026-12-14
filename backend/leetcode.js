import { problems } from '../frontend/src/data/problems.js';
import { executeWithJudge0 } from './compiler.js';

const specs = [
  ['twoSum', ['int[]', 'int'], 'int[]', false, true],
  ['maxProfit', ['int[]'], 'int'],
  ['containsDuplicate', ['int[]'], 'boolean'],
  ['isAnagram', ['String', 'String'], 'boolean'],
  ['isPalindrome', ['String'], 'boolean'],
  ['merge', ['int[]', 'int', 'int[]', 'int'], 'int[]', true],
  ['lengthOfLongestSubstring', ['String'], 'int'],
  ['minSubArrayLen', ['int', 'int[]'], 'int'],
  ['searchInsert', ['int[]', 'int'], 'int'],
  ['search', ['int[]', 'int'], 'int'],
  ['climbStairs', ['int'], 'int'],
  ['maxSubArray', ['int[]'], 'int'],
  ['isHappy', ['int'], 'boolean'],
  ['wordPattern', ['String', 'String'], 'boolean'],
  ['topKFrequent', ['int[]', 'int'], 'int[]', false, true],
  ['groupAnagrams', ['String[]'], 'List<List<String>>', false, true],
  ['productExceptSelf', ['int[]'], 'int[]'],
  ['isValidBST', ['TreeNode'], 'boolean'],
  ['isSymmetric', ['TreeNode'], 'boolean'],
  ['invertTree', ['TreeNode'], 'TreeNode'],
  ['maxDepth', ['TreeNode'], 'int'],
  ['isSameTree', ['TreeNode', 'TreeNode'], 'boolean'],
  ['mergeTwoLists', ['ListNode', 'ListNode'], 'ListNode'],
  ['reverseList', ['ListNode'], 'ListNode'],
  ['isPalindrome', ['ListNode'], 'boolean'],
  ['isValid', ['String'], 'boolean'],
  ['dailyTemperatures', ['int[]'], 'int[]'],
  ['MinStack', [], 'int[]', false, false, 'minStack'],
  ['generateParenthesis', ['int'], 'List<String>', false, true],
  ['permute', ['int[]'], 'List<List<Integer>>', false, 'outer'],
  ['subsets', ['int[]'], 'List<List<Integer>>', false, 'outer'],
  ['letterCombinations', ['String'], 'List<String>', false, true],
  ['solveNQueens', ['int'], 'List<List<String>>', false, 'outer'],
  ['ladderLength', ['String', 'String', 'List<String>'], 'int'],
  ['numIslands', ['char[][]'], 'int'],
  ['canFinish', ['int', 'int[][]'], 'boolean'],
  ['findKthLargest', ['int[]', 'int'], 'int'],
  ['sortColors', ['int[]'], 'int[]', true],
  ['firstBadVersion', ['int'], 'int', false, false, 'firstBadVersion'],
  ['lengthOfLIS', ['int[]'], 'int'],
  ['rotate', ['int[]', 'int'], 'int[]', true],
  ['majorityElement', ['int[]'], 'int'],
  ['missingNumber', ['int[]'], 'int'],
  ['combinationSum', ['int[]', 'int'], 'List<List<Integer>>', false, 'combinations'],
  ['rob', ['int[]'], 'int'],
  ['levelOrder', ['TreeNode'], 'List<List<Integer>>'],
  ['minPathSum', ['int[][]'], 'int'],
  ['coinChange', ['int[]', 'int'], 'int'],
  ['MyQueue', [], 'Object[]', false, false, 'myQueue'],
  ['canJump', ['int[]'], 'boolean'],
];

const hiddenCases = {
  1: [['nums = [3,2,4], target = 6', '[1,2]']],
  2: [['prices = [7,6,4,3,1]', '0']],
  3: [['nums = [1,2,3,4]', 'false']],
  4: [['s = "rat", t = "car"', 'false']],
  5: [['s = "race a car"', 'false']],
  6: [['nums1 = [1], m = 1, nums2 = [], n = 0', '[1]']],
  7: [['s = "bbbbb"', '1']],
  8: [['target = 4, nums = [1,4,4]', '1']],
  9: [['nums = [1,3,5,6], target = 2', '1']],
  10: [['nums = [-1,0,3,5,9,12], target = 2', '-1']],
  11: [['n = 5', '8']],
  12: [['nums = [-2,-1]', '-1']],
  13: [['n = 2', 'false']],
  14: [['pattern = "abba", s = "dog cat cat fish"', 'false']],
  15: [['nums = [1], k = 1', '[1]']],
  16: [['strs = [""]', '[[""]]']],
  17: [['nums = [-1,1,0,-3,3]', '[0,0,9,0,0]']],
  18: [['root = [5,1,4,null,null,3,6]', 'false']],
  19: [['root = [1,2,2,null,3,null,3]', 'false']],
  20: [['root = [1]', '[1]']],
  21: [['root = []', '0']],
  22: [['p = [1,2], q = [1,null,2]', 'false']],
  23: [['l1 = [], l2 = [0]', '[0]']],
  24: [['head = [1,2]', '[2,1]']],
  25: [['head = [1,2]', 'false']],
  26: [['s = "(]"', 'false']],
  27: [['temperatures = [30,40,50,60]', '[1,1,1,0]']],
  28: [['push(1), push(2), getMin(), pop(), top(), getMin()', '[1,1,1]']],
  29: [['n = 1', '["()"]']],
  30: [['nums = [0,1]', '[[0,1],[1,0]]']],
  31: [['nums = [0]', '[[],[0]]']],
  32: [['digits = ""', '[]']],
  33: [['n = 1', '[["Q"]]']],
  34: [['beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log"]', '0']],
  35: [['grid = [["1","0"],["0","1"]]', '2']],
  36: [['numCourses = 2, prerequisites = [[1,0],[0,1]]', 'false']],
  37: [['nums = [3,2,3,1,2,4,5,5,6], k = 4', '4']],
  38: [['nums = [0]', '[0]']],
  39: [['n = 1, bad = 1', '1']],
  40: [['nums = [0,1,0,3,2,3]', '4']],
  41: [['nums = [-1,-100,3,99], k = 2', '[3,99,-1,-100]']],
  42: [['nums = [3,2,3]', '3']],
  43: [['nums = [0]', '1']],
  44: [['candidates = [2], target = 1', '[]']],
  45: [['nums = [1,2,3,1]', '4']],
  46: [['root = [1]', '[[1]]']],
  47: [['grid = [[1,2],[1,1]]', '3']],
  48: [['coins = [2], amount = 3', '-1']],
  49: [['push(4), push(5), pop(), peek(), empty()', '[4,5,false]']],
  50: [['nums = [3,2,1,0,4]', 'false']],
};

const additionalHiddenCases = {
  1: [['nums = [3,3], target = 6', '[0,1]']],
  2: [['prices = [1,2]', '1']],
  3: [['nums = [1,2,3]', 'false']],
  4: [['s = "a", t = "ab"', 'false']],
  5: [['s = " "', 'true']],
  6: [['nums1 = [0], m = 0, nums2 = [1], n = 1', '[1]']],
  7: [['s = ""', '0']],
  8: [['target = 11, nums = [1,2,3,4,5]', '3']],
  9: [['nums = [1,3], target = 2', '1']],
  10: [['nums = [5], target = 5', '0']],
  11: [['n = 1', '1']],
  12: [['nums = [5,4,-1,7,8]', '23']],
  13: [['n = 20', 'false']],
  14: [['pattern = "abba", s = "dog dog dog dog"', 'false']],
  15: [['nums = [1,1,1,2,2,3], k = 2', '[1,2]']],
  16: [['strs = ["a","b"]', '[["a"],["b"]]']],
  17: [['nums = [2,3,4,5]', '[60,40,30,24]']],
  18: [['root = [2,2,2]', 'false']],
  19: [['root = [1,2,2]', 'true']],
  20: [['root = [1,2]', '[1,null,2]']],
  21: [['root = [1,2,3]', '2']],
  22: [['p = [], q = []', 'true']],
  23: [['l1 = [1], l2 = [2]', '[1,2]']],
  24: [['head = []', '[]']],
  25: [['head = [1]', 'true']],
  26: [['s = ""', 'true']],
  27: [['temperatures = [30,60,90]', '[1,1,0]']],
  29: [['n = 2', '["(())","()()"]']],
  30: [['nums = [1]', '[[1]]']],
  31: [['nums = []', '[[]]']],
  32: [['digits = "2"', '["a","b","c"]']],
  33: [['n = 2', '[]']],
  34: [['beginWord = "a", endWord = "c", wordList = ["a","b","c"]', '2']],
  35: [['grid = [["1"]]', '1']],
  36: [['numCourses = 1, prerequisites = []', 'true']],
  37: [['nums = [2,1], k = 2', '1']],
  38: [['nums = [1,2,0]', '[0,1,2]']],
  39: [['n = 2, bad = 1', '1']],
  40: [['nums = [7,7,7,7]', '1']],
  41: [['nums = [1,2], k = 3', '[2,1]']],
  42: [['nums = [1]', '1']],
  43: [['nums = [1]', '0']],
  44: [['candidates = [1], target = 2', '[[1,1]]']],
  45: [['nums = [2,1,1,2]', '4']],
  46: [['root = [1,2,3]', '[[1],[2,3]]']],
  47: [['grid = [[1,2],[3,4]]', '7']],
  48: [['coins = [1,2,5], amount = 0', '0']],
  50: [['nums = [0]', 'true']],
};

function splitTopLevel(source, delimiter = ',') {
  const parts = [];
  let start = 0;
  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === '[' || char === '(') depth += 1;
    else if (char === ']' || char === ')') depth -= 1;
    else if (char === delimiter && depth === 0) {
      parts.push(source.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(source.slice(start).trim());
  return parts.filter(Boolean);
}

function parseValue(value) {
  return JSON.parse(value);
}

function parseAssignments(source) {
  const values = {};
  for (const assignment of splitTopLevel(source)) {
    const match = assignment.match(/^(\w+)\s*=\s*(.+)$/s);
    if (!match) throw new Error(`Unsupported test input: ${source}`);
    values[match[1]] = parseValue(match[2]);
  }
  return values;
}

function javaString(value) {
  return JSON.stringify(value).replace(/\u2028|\u2029/g, (char) =>
    char === '\u2028' ? '\\u2028' : '\\u2029');
}

function literal(value, type, language) {
  const java = language === 'Java';
  if (type === 'int') return String(value);
  if (type === 'boolean') return value ? 'true' : 'false';
  if (type === 'String') return java ? javaString(value) : javaString(value);
  if (type === 'int[]') {
    const values = value.map(String).join(',');
    return java ? `new int[]{${values}}` : `vector<int>{${values}}`;
  }
  if (type === 'String[]' || type === 'List<String>') {
    const values = value.map((item) => javaString(item)).join(',');
    return java
      ? (type === 'String[]' ? `new String[]{${values}}` : `Arrays.asList(${values})`)
      : `vector<string>{${values}}`;
  }
  if (type === 'int[][]') {
    return java
      ? `new int[][]{${value.map((row) => `{${row.join(',')}}`).join(',')}}`
      : `vector<vector<int>>{${value.map((row) => `vector<int>{${row.join(',')}}`).join(',')}}`;
  }
  if (type === 'char[][]') {
    return java
      ? `new char[][]{${value.map((row) => `{${row.map((cell) => javaString(cell).replace(/"/g, "'")).join(',')}}`).join(',')}}`
      : `vector<vector<char>>{${value.map((row) => `vector<char>{${row.map((cell) => `'${cell}'`).join(',')}}`).join(',')}}`;
  }
  if (type === 'TreeNode') {
    return java
      ? `makeTree(new Integer[]{${value.map((v) => v === null ? 'null' : v).join(',')}})`
      : `makeTree(vector<long long>{${value.map((v) => v === null ? 'LLONG_MIN' : v).join(',')}})`;
  }
  if (type === 'ListNode') {
    return java ? `makeList(new int[]{${value.join(',')}})` : `makeList(vector<int>{${value.join(',')}})`;
  }
  throw new Error(`No ${language} literal generator for ${type}.`);
}

const parameterNames = {
  1: ['nums', 'target'], 2: ['prices'], 3: ['nums'], 4: ['s', 't'], 5: ['s'],
  6: ['nums1', 'm', 'nums2', 'n'], 7: ['s'], 8: ['target', 'nums'],
  9: ['nums', 'target'], 10: ['nums', 'target'], 11: ['n'], 12: ['nums'], 13: ['n'],
  14: ['pattern', 's'], 15: ['nums', 'k'], 16: ['strs'], 17: ['nums'],
  18: ['root'], 19: ['root'], 20: ['root'], 21: ['root'], 22: ['p', 'q'],
  23: ['l1', 'l2'], 24: ['head'], 25: ['head'], 26: ['s'], 27: ['temperatures'],
  29: ['n'], 30: ['nums'], 31: ['nums'], 32: ['digits'], 33: ['n'],
  34: ['beginWord', 'endWord', 'wordList'], 35: ['grid'], 36: ['numCourses', 'prerequisites'],
  37: ['nums', 'k'], 38: ['nums'], 39: ['n'], 40: ['nums'], 41: ['nums', 'k'],
  42: ['nums'], 43: ['nums'], 44: ['candidates', 'target'], 45: ['nums'],
  46: ['root'], 47: ['grid'], 48: ['coins', 'amount'], 50: ['nums'],
};

function operationSource(problemId, language, spec, index) {
  const java = language === 'Java';
  const operations = problemId === 28
    ? (index === 0
      ? [['push', [-2]], ['push', [0]], ['push', [-3]], ['getMin', []], ['pop', []], ['top', []], ['getMin', []]]
      : [['push', [1]], ['push', [2]], ['getMin', []], ['pop', []], ['top', []], ['getMin', []]])
    : (index === 0
      ? [['push', [1]], ['push', [2]], ['peek', []], ['pop', []], ['empty', []]]
      : [['push', [4]], ['push', [5]], ['pop', []], ['peek', []], ['empty', []]]);
  const lines = [
    `${spec[0]} instance = new ${spec[0]}();`,
    java ? 'List<Object> output = new ArrayList<>();' : 'vector<string> output;',
  ];
  for (const [method, args] of operations) {
    const call = `instance.${method}(${args.join(',')})`;
    if (method === 'push' || method === 'pop') {
      lines.push(`${call};`);
    } else {
      lines.push(java ? `output.add(${call});` : `output.push_back(json(${call}));`);
    }
  }
  if (java) {
    return `{ ${lines.join(' ')} emit(${index}, output); }`;
  }
  return `{ ${lines.join(' ')} emitRaw(${index}, output); }`;
}

function caseSource(problem, test, index, language, spec) {
  const java = language === 'Java';
  if (problem.id === 28 || problem.id === 49) {
    return operationSource(problem.id, language, spec, index);
  }
  const values = parseAssignments(test.input);
  if (problem.id === 39) {
    const bad = values.bad;
    const expression = java
      ? `VersionControl.badVersion = ${bad};`
      : `badVersion = ${bad};`;
    const methodCall = java
      ? `new Solution().firstBadVersion(${values.n})`
      : `Solution{}.firstBadVersion(${values.n})`;
    return `{ ${expression} emit(${index}, ${methodCall}); }`;
  }
  const names = parameterNames[problem.id];
  if (!names) throw new Error(`Problem ${problem.id} has no parameter metadata.`);
  const declarations = spec[1].map((type, argIndex) => {
    const name = `arg${argIndex}`;
    const value = values[names[argIndex]];
    const expr = literal(value, type, language);
    return java ? `${type === 'List<String>' ? 'List<String>' : type} ${name} = ${expr};`
      : `auto ${name} = ${expr};`;
  });
  const callArgs = spec[1].map((_type, argIndex) => `arg${argIndex}`).join(', ');
  let expression;
  if (spec[3]) {
    expression = java
      ? `new Solution().${spec[0]}(${callArgs}); Object result = arg0;`
      : `Solution{}.${spec[0]}(${callArgs}); auto result = arg0;`;
  } else {
    expression = java
      ? `Object result = new Solution().${spec[0]}(${callArgs});`
      : `auto result = Solution{}.${spec[0]}(${callArgs});`;
  }
  const serialize = (spec[2] === 'TreeNode' || spec[2] === 'ListNode')
    ? (java ? 'json(result)' : `json(${spec[2] === 'TreeNode' ? 'treeValues(result)' : 'listValues(result)'})`)
    : 'json(result)';
  return java
    ? `{ ${declarations.join(' ')} ${expression} emit(${index}, result); }`
    : `{ ${declarations.join(' ')} ${expression} emit(${index}, ${serialize}); }`;
}

function javaHarness(problem, source, tests, spec) {
  const cases = tests.map((test, i) => caseSource(problem, test, i, 'Java', spec));
  const imports = source.match(/^\s*import\s+[^;]+;\s*$/gm) || [];
  const userCode = source
    .replace(/^\s*import\s+[^;]+;\s*$/gm, '')
    .replace(/\bpublic\s+class\s+Solution\b/, 'class Solution');
  const nodeTypes = `
class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val=v; } }
class ListNode { int val; ListNode next; ListNode(int v) { val=v; } }
class VersionControl { static int badVersion; boolean isBadVersion(int n) { return n >= badVersion; } }
`;
  const helpers = `
static TreeNode makeTree(Integer[] a) { if(a.length==0 || a[0]==null)return null; TreeNode r=new TreeNode(a[0]); Queue<TreeNode> q=new LinkedList<>(); q.add(r); int i=1; while(i<a.length&&!q.isEmpty()){TreeNode n=q.remove(); if(i<a.length&&a[i]!=null){n.left=new TreeNode(a[i]);q.add(n.left);} i++; if(i<a.length&&a[i]!=null){n.right=new TreeNode(a[i]);q.add(n.right);} i++;} return r; }
static ListNode makeList(int[] a) { ListNode d=new ListNode(0),p=d; for(int v:a){p.next=new ListNode(v);p=p.next;} return d.next; }
static Object treeValues(TreeNode n) { List<Object> a=new ArrayList<>(); Queue<TreeNode> q=new LinkedList<>(); q.add(n); while(!q.isEmpty()){TreeNode x=q.remove(); if(x==null)a.add(null); else {a.add(x.val);q.add(x.left);q.add(x.right);} } while(!a.isEmpty()&&a.get(a.size()-1)==null)a.remove(a.size()-1); return a; }
static Object listValues(ListNode n) { List<Integer>a=new ArrayList<>(); while(n!=null){a.add(n.val);n=n.next;} return a; }
static String quote(String s) { return "\\"" + s.replace("\\\\","\\\\\\\\").replace("\\"","\\\\\\"").replace("\\n","\\\\n").replace("\\r","\\\\r").replace("\\t","\\\\t") + "\\""; }
static String json(Object x) { if(x==null)return "null"; if(x instanceof String)return quote((String)x); if(x instanceof Boolean || x instanceof Number)return x.toString(); if(x instanceof TreeNode)return json(treeValues((TreeNode)x)); if(x instanceof ListNode)return json(listValues((ListNode)x)); StringJoiner j=new StringJoiner(",","[","]"); if(x.getClass().isArray()){int n=java.lang.reflect.Array.getLength(x); for(int i=0;i<n;i++)j.add(json(java.lang.reflect.Array.get(x,i)));} else if(x instanceof Iterable){for(Object v:(Iterable<?>)x)j.add(json(v));} else return quote(x.toString()); return j.toString(); }
static void emit(int i,Object v){System.out.println("CQ_RESULT:"+i+":"+json(v));}
`;
  return `import java.util.*;\nimport java.lang.reflect.*;\n${imports.join('\n')}\n${nodeTypes}\n${userCode}\npublic class Main { ${helpers} public static void main(String[] args) { ${cases.join(' ')} } }`;
}

function cppHarness(problem, source, tests, spec) {
  const cases = tests.map((test, i) => caseSource(problem, test, i, 'C++', spec));
  const nodeTypes = `
struct TreeNode { int val; TreeNode* left; TreeNode* right; TreeNode(int x):val(x),left(nullptr),right(nullptr){} };
struct ListNode { int val; ListNode* next; ListNode(int x):val(x),next(nullptr){} };
long long badVersion=1;
struct VersionControl { bool isBadVersion(int n){return n>=badVersion;} };
TreeNode* makeTree(vector<long long> a){if(a.empty()||a[0]==LLONG_MIN)return nullptr;TreeNode*r=new TreeNode((int)a[0]);queue<TreeNode*>q;q.push(r);size_t i=1;while(i<a.size()&&!q.empty()){auto*n=q.front();q.pop();if(i<a.size()&&a[i]!=LLONG_MIN){n->left=new TreeNode((int)a[i]);q.push(n->left);}i++;if(i<a.size()&&a[i]!=LLONG_MIN){n->right=new TreeNode((int)a[i]);q.push(n->right);}i++;}return r;}
ListNode* makeList(vector<int>a){ListNode d(0),*p=&d;for(int x:a){p->next=new ListNode(x);p=p->next;}return d.next;}
vector<optional<int>> treeValues(TreeNode*n){vector<optional<int>>a;queue<TreeNode*>q;q.push(n);while(!q.empty()){auto*x=q.front();q.pop();if(!x)a.push_back(nullopt);else{a.push_back(x->val);q.push(x->left);q.push(x->right);}}while(!a.empty()&&!a.back())a.pop_back();return a;}
vector<int> listValues(ListNode*n){vector<int>a;while(n){a.push_back(n->val);n=n->next;}return a;}
string quote(string s){string o="\\"";for(char c:s){if(c=='\\\\'||c=='\\"')o+='\\\\';if(c=='\\n')o+="\\\\n";else if(c=='\\r')o+="\\\\r";else o+=c;}return o+"\\"";}
string json(string s){return quote(s);} string json(const char*s){return quote(s);} string json(bool x){return x?"true":"false";} string json(optional<int>x){return x?to_string(*x):"null";}
template<class T> string json(T x){return to_string(x);}
template<class T> string json(vector<T> a){string s="[";for(size_t i=0;i<a.size();i++){if(i)s+=",";s+=json(a[i]);}return s+"]";}
void emit(int i,string value){cout<<"CQ_RESULT:"<<i<<":"<<value<<"\\n";}
void emitRaw(int i,vector<string> values){string s="[";for(size_t n=0;n<values.size();n++){if(n)s+=",";s+=values[n];}emit(i,s+"]");}
template<class T> void emit(int i,T value){emit(i,json(value));}
`;
  const badVersion = tests.map((test) => {
    if (problem.id !== 39) return '';
    return `badVersion=${parseAssignments(test.input).bad};`;
  }).join('');
  let userCode = source;
  if (problem.id === 39) {
    userCode = userCode.replace(/class\s+Solution\s*\{/, 'class Solution : public VersionControl {');
  }
  return `#include <bits/stdc++.h>\n#include <optional>\nusing namespace std;\n${nodeTypes}\n${userCode}\nint main(){ ${badVersion} ${cases.join(' ')} }`;
}

function normalize(value, unordered) {
  if (!Array.isArray(value)) return value;
  const nestedMode = unordered === true;
  const values = value.map((item) => normalize(item, nestedMode));
  if (unordered === true || unordered === 'outer' || unordered === 'combinations') {
    if (unordered === 'combinations') {
      for (const item of values) {
        if (Array.isArray(item)) item.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
      }
    }
    return values.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  return values;
}

function parseRunnerOutput(stdout, count) {
  const results = new Map();
  for (const line of stdout.split(/\r?\n/)) {
    const match = line.match(/^CQ_RESULT:(\d+):(.*)$/);
    if (match) {
      try {
        results.set(Number(match[1]), JSON.parse(match[2]));
      } catch {
        throw new Error('The test harness returned invalid output.');
      }
    }
  }
  return Array.from({ length: count }, (_value, index) => results.get(index));
}

function displayOutput(stdout) {
  return stdout
    .split(/\r?\n/)
    .filter((line) =>
      !/^CQ_RESULT:\d+:/.test(line) &&
      !/^\[[\d.]+s\]\[warning\]\[os,thread\] Failed to start thread/.test(line))
    .join('\n')
    .trim();
}

export async function runLeetCode(problemId, language, source, action, runner = executeWithJudge0) {
  const problem = problems.find((item) => item.id === problemId);
  const spec = specs[problemId - 1];
  if (!problem || !spec || !['Java', 'C++'].includes(language) || !['run', 'submit'].includes(action)) {
    throw new Error('Unsupported problem, language, or action.');
  }
  let publicTests;
  if (problemId === 28) {
    publicTests = [{ input: 'push(-2), push(0), push(-3), getMin(), pop(), top(), getMin()', expected: [-3, 0, -2] }];
  } else if (problemId === 49) {
    publicTests = [{ input: '', expected: [1, 1, false] }];
  } else {
    publicTests = problem.examples.map((example) => ({
      input: example.input,
      expected: parseValue(example.output),
    }));
  }
  const privateTests = [
    ...(hiddenCases[problemId] || []),
    ...(additionalHiddenCases[problemId] || []),
  ].map(([input, expected]) => ({
    input,
    expected: parseValue(expected),
  }));
  const tests = action === 'submit' ? [...publicTests, ...privateTests] : publicTests;
  const generated = language === 'Java'
    ? javaHarness(problem, source, tests, spec)
    : cppHarness(problem, source, tests, spec);
  const execution = await runner({ language, code: generated });
  if (execution.status !== 'Finished') {
    return {
      ...execution,
      problemTitle: problem.title,
      status: execution.status,
      cases: [],
      passedTests: 0,
      totalTests: tests.length,
    };
  }
  const actual = parseRunnerOutput(execution.stdout, tests.length);
  const cases = tests.map((test, index) => {
    const expected = normalize(test.expected, spec[4]);
    const received = actual[index] === undefined ? undefined : normalize(actual[index], spec[4]);
    return {
      index: index + 1,
      passed: JSON.stringify(received) === JSON.stringify(expected),
      ...(action === 'run' || index < publicTests.length
        ? { input: test.input, expected, actual: received ?? '(no result)' }
        : {}),
    };
  });
  const passed = cases.filter((item) => item.passed).length;
  return {
    ...execution,
    stdout: displayOutput(execution.stdout),
    problemTitle: problem.title,
    status: passed === tests.length ? 'Accepted' : 'Wrong Answer',
    cases,
    passedTests: passed,
    totalTests: tests.length,
    message: `${passed} of ${tests.length} test cases passed.`,
  };
}
