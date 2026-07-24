export const codingQuestions = {
  easy: [
    {
      id: "easy_q1",
      title: "CREATE TABLE",
      description: "Create a table named employees with the following columns:\n\n• emp_id: INT (PRIMARY KEY)\n• emp_name: VARCHAR(100) (NOT NULL)\n• department: VARCHAR(50)\n• salary: INT",
      starterCode: "CREATE TABLE employees (\n    -- Write your query here\n);",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute(user_query)
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='employees'")
        table = cursor.fetchone()
        if not table:
            return {"passed": False, "error": "Table 'employees' was not created."}
        cursor.execute("PRAGMA table_info(employees)")
        columns = cursor.fetchall()
        col_map = {col[1].lower(): col for col in columns}
        required_cols = ['emp_id', 'emp_name', 'department', 'salary']
        for col_name in required_cols:
            if col_name not in col_map:
                return {"passed": False, "error": f"Column '{col_name}' is missing."}
        if col_map['emp_id'][5] != 1:
            return {"passed": False, "error": "emp_id must be the PRIMARY KEY."}
        if col_map['emp_name'][3] != 1:
            return {"passed": False, "error": "emp_name must have NOT NULL constraint."}
        try:
            cursor.execute("INSERT INTO employees (emp_id, emp_name, department, salary) VALUES (1, 'A', 'IT', 100)")
            cursor.execute("INSERT INTO employees (emp_id, emp_name, department, salary) VALUES (1, 'B', 'HR', 200)")
            return {"passed": False, "error": "emp_id should reject duplicate values (PRIMARY KEY constraint violation expected)."}
        except sqlite3.IntegrityError:
            pass
        try:
            cursor.execute("INSERT INTO employees (emp_id, emp_name, department, salary) VALUES (2, NULL, 'IT', 100)")
            return {"passed": False, "error": "emp_name should reject NULL values (NOT NULL constraint violation expected)."}
        except sqlite3.IntegrityError:
            pass
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "easy_q2",
      title: "INSERT",
      description: "Insert the following employee record into the employees table:\n\n• emp_id: 101\n• emp_name: 'Akash'\n• department: 'IT'\n• salary: 50000",
      starterCode: "INSERT INTO employees\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        cursor.execute(user_query)
        cursor.execute("SELECT emp_id, emp_name, department, salary FROM employees WHERE emp_id = 101")
        row = cursor.fetchone()
        if not row:
            return {"passed": False, "error": "No record found with emp_id = 101."}
        if row[1] != 'Akash' or row[2] != 'IT' or row[3] != 50000:
            return {"passed": False, "error": f"Expected (101, 'Akash', 'IT', 50000), but got {row}"}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "easy_q3",
      title: "UPDATE",
      description: "Update the salary of the employee whose emp_id = 101 to 65000.",
      starterCode: "UPDATE employees\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        cursor.execute("INSERT INTO employees VALUES (101, 'Akash', 'IT', 50000)")
        cursor.execute(user_query)
        cursor.execute("SELECT salary FROM employees WHERE emp_id = 101")
        row = cursor.fetchone()
        if not row:
            return {"passed": False, "error": "Employee with emp_id = 101 not found."}
        if row[0] != 65000:
            return {"passed": False, "error": f"Expected salary of 65000, but got {row[0]}"}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "easy_q4",
      title: "DELETE",
      description: "Delete the employee whose emp_id = 101 from the employees table.",
      starterCode: "DELETE FROM employees\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        cursor.execute("INSERT INTO employees VALUES (101, 'Akash', 'IT', 50000)")
        cursor.execute(user_query)
        cursor.execute("SELECT COUNT(*) FROM employees WHERE emp_id = 101")
        row = cursor.fetchone()
        if row[0] != 0:
            return {"passed": False, "error": "Employee with emp_id = 101 was not deleted."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "easy_q5",
      title: "SELECT",
      description: "Display all the records from the employees table.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        data = [
            (101, 'Akash', 'IT', 50000),
            (102, 'Neha', 'HR', 60000)
        ]
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        if len(rows) != 2:
            return {"passed": False, "error": f"Expected 2 rows, but got {len(rows)}."}
        row_set = {r for r in rows}
        expected_set = {
            (101, 'Akash', 'IT', 50000),
            (102, 'Neha', 'HR', 60000)
        }
        if row_set != expected_set:
            return {"passed": False, "error": "Returned data does not match the employees table records."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    }
  ],
  medium: [
    {
      id: "medium_q1",
      title: "WHERE + ORDER BY",
      description: "Display all employees whose salary is greater than 40000, sorted by salary in descending order.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        data = [
            (101, 'Akash', 'IT', 50000),
            (102, 'Bob', 'HR', 35000),
            (103, 'Charlie', 'Finance', 45000),
            (104, 'David', 'IT', 60000)
        ]
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        expected = [
            (104, 'David', 'IT', 60000),
            (101, 'Akash', 'IT', 50000),
            (103, 'Charlie', 'Finance', 45000)
        ]
        if len(rows) != len(expected):
            return {"passed": False, "error": f"Expected {len(expected)} rows, but got {len(rows)}."}
        for r, exp in zip(rows, expected):
            if r[-1] != exp[-1]:
                return {"passed": False, "error": "Ordering or selection of salaries is incorrect."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "medium_q2",
      title: "DISTINCT",
      description: "Display all unique department names from the employees table.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        data = [
            (101, 'Akash', 'IT', 50000),
            (102, 'Bob', 'HR', 35000),
            (103, 'Charlie', 'IT', 45000),
            (104, 'David', 'HR', 60000),
            (105, 'Eve', 'Finance', 55000)
        ]
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        depts = sorted([r[0] for r in rows if r[0] is not None])
        expected = sorted(['IT', 'HR', 'Finance'])
        if depts != expected:
            return {"passed": False, "error": f"Expected distinct departments {expected}, but got {depts}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "medium_q3",
      title: "GROUP BY",
      description: "Display the number of employees in each department.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        data = [
            (101, 'Akash', 'IT', 50000),
            (102, 'Bob', 'HR', 35000),
            (103, 'Charlie', 'IT', 45000),
            (104, 'David', 'IT', 60000),
            (105, 'Eve', 'Finance', 55000)
        ]
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        res = {r[0]: r[1] for r in rows if r[0] is not None}
        expected = {'IT': 3, 'HR': 1, 'Finance': 1}
        if res != expected:
            return {"passed": False, "error": f"Expected counts {expected}, but got {res}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "medium_q4",
      title: "HAVING",
      description: "Display only those departments having more than 3 employees.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        data = [
            (101, 'Akash', 'IT', 50000), (102, 'Bob', 'IT', 35000), (103, 'Charlie', 'IT', 45000), (104, 'David', 'IT', 60000),
            (105, 'Eve', 'HR', 55000), (106, 'Frank', 'HR', 50000),
            (107, 'Grace', 'Finance', 70000)
        ]
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        res = [r[0] for r in rows if r[0] is not None]
        if 'IT' not in res or len(res) != 1:
            return {"passed": False, "error": f"Expected only department 'IT', but got {res}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "medium_q5",
      title: "Aggregate Functions",
      description: "Find the following metrics from the employees table:\n\n• highest_salary: Highest Salary\n• lowest_salary: Lowest Salary\n• average_salary: Average Salary",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT PRIMARY KEY, emp_name VARCHAR(100) NOT NULL, department VARCHAR(50), salary INT)")
        data = [
            (101, 'Akash', 'IT', 50000),
            (102, 'Bob', 'HR', 30000),
            (103, 'Charlie', 'Finance', 70000)
        ]
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", data)
        cursor.execute(user_query)
        row = cursor.fetchone()
        if not row or len(row) < 3:
            return {"passed": False, "error": "Ensure you select max, min, and avg values."}
        val_set = set(row)
        if 70000 not in val_set or 30000 not in val_set or (50000 not in val_set and 50000.0 not in val_set):
            return {"passed": False, "error": f"Values do not match expected Max: 70000, Min: 30000, Avg: 50000. Got: {row}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    }
  ],
  hard: [
    {
      id: "hard_q1",
      title: "INNER JOIN",
      description: "Given two tables:\n• employees (emp_id, emp_name, dept_id)\n• departments (dept_id, dept_name)\n\nDisplay employee name along with department name.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT, emp_name VARCHAR(100), dept_id INT)")
        cursor.execute("CREATE TABLE departments (dept_id INT, dept_name VARCHAR(100))")
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?)", [(1, 'Akash', 10), (2, 'Bob', 20), (3, 'Charlie', 99)])
        cursor.executemany("INSERT INTO departments VALUES (?, ?)", [(10, 'IT'), (20, 'HR'), (30, 'Finance')])
        cursor.execute(user_query)
        rows = cursor.fetchall()
        expected = {('Akash', 'IT'), ('Bob', 'HR')}
        res = {(r[0], r[1]) for r in rows}
        if res != expected:
            return {"passed": False, "error": f"Expected rows {expected}, but got {res}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "hard_q2",
      title: "Subquery",
      description: "Find the employee(s) who receive the highest salary from the employees table. Return all their fields.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE employees (emp_id INT, emp_name VARCHAR(100), department VARCHAR(50), salary INT)")
        data = [
            (101, 'Akash', 'IT', 50000),
            (102, 'Bob', 'HR', 60000),
            (103, 'Charlie', 'Finance', 60000),
            (104, 'David', 'IT', 45000)
        ]
        cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        expected = {
            (102, 'Bob', 'HR', 60000),
            (103, 'Charlie', 'Finance', 60000)
        }
        res = {tuple(r) for r in rows}
        if res != expected:
            return {"passed": False, "error": f"Expected employees with max salary: {expected}. Got: {res}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "hard_q3",
      title: "RANK()",
      description: "Table: student_marks (student_name, subject, marks).\n\nDisplay each student's rank within each subject based on marks in descending order using the RANK() window function.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE student_marks (student_name VARCHAR(100), subject VARCHAR(50), marks INT)")
        data = [
            ('Akash', 'Maths', 90),
            ('Bob', 'Maths', 80),
            ('Charlie', 'Maths', 90),
            ('David', 'Science', 95),
            ('Eve', 'Science', 90)
        ]
        cursor.executemany("INSERT INTO student_marks VALUES (?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        maths_ranks = {}
        science_ranks = {}
        try:
            for r in rows:
                if r[0] == 'Maths' or r[1] == 'Maths':
                    name = r[1] if r[0] == 'Maths' else r[0]
                    maths_ranks[name] = r[-1]
                elif r[0] == 'Science' or r[1] == 'Science':
                    name = r[1] if r[0] == 'Science' else r[0]
                    science_ranks[name] = r[-1]
        except Exception as e:
            return {"passed": False, "error": f"Error parsing result: {str(e)}"}
        if maths_ranks.get('Akash') != 1 or maths_ranks.get('Charlie') != 1 or maths_ranks.get('Bob') != 3:
            return {"passed": False, "error": f"Incorrect RANK() calculation for Maths. Got: {maths_ranks}"}
        if science_ranks.get('David') != 1 or science_ranks.get('Eve') != 2:
            return {"passed": False, "error": f"Incorrect RANK() calculation for Science. Got: {science_ranks}"}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "hard_q4",
      title: "ROW_NUMBER()",
      description: "Table: student_marks (student_name, subject, marks).\n\nGenerate a unique row number for every student in each subject ordered by marks.",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE student_marks (student_name VARCHAR(100), subject VARCHAR(50), marks INT)")
        data = [
            ('Akash', 'Maths', 90),
            ('Bob', 'Maths', 80),
            ('Charlie', 'Maths', 90)
        ]
        cursor.executemany("INSERT INTO student_marks VALUES (?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        row_numbers = [r[-1] for r in rows]
        if sorted(row_numbers) != [1, 2, 3]:
            return {"passed": False, "error": f"Expected row numbers [1, 2, 3], but got {row_numbers}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    },
    {
      id: "hard_q5",
      title: "NTILE()",
      description: "Table: student_marks (student_name, subject, marks).\n\nDivide students into 4 equal performance groups based on marks for each subject using NTILE(4).",
      starterCode: "SELECT\n-- Write your query here",
      verifyScript: `
import sqlite3
import json

def verify(user_query):
    conn = sqlite3.connect(':memory:')
    cursor = conn.cursor()
    try:
        cursor.execute("CREATE TABLE student_marks (student_name VARCHAR(100), subject VARCHAR(50), marks INT)")
        data = [
            ('A', 'Maths', 90), ('B', 'Maths', 85), ('C', 'Maths', 80), ('D', 'Maths', 75),
            ('E', 'Maths', 70), ('F', 'Maths', 65), ('G', 'Maths', 60), ('H', 'Maths', 55)
        ]
        cursor.executemany("INSERT INTO student_marks VALUES (?, ?, ?)", data)
        cursor.execute(user_query)
        rows = cursor.fetchall()
        groups = [r[-1] for r in rows]
        if len(groups) != 8:
            return {"passed": False, "error": f"Expected 8 rows, but got {len(groups)}."}
        counts = {g: groups.count(g) for g in set(groups)}
        if counts != {1: 2, 2: 2, 3: 2, 4: 2}:
            return {"passed": False, "error": f"NTILE(4) did not distribute groups equally. Got counts: {counts}."}
        return {"passed": True, "error": None}
    except Exception as e:
        return {"passed": False, "error": str(e)}
    finally:
        conn.close()
`
    }
  ]
};
