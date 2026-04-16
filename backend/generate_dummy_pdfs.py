from fpdf import FPDF

def create_jnf():
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Arial", size=12)
    text = """
    Job Title: Software Development Engineer
    Formal Designation: SDE 1
    Location of posting: Bangalore
    Mode of work: Hybrid
    Job Description:
    We are looking for an SDE 1 to join our backend team. You will be responsible for building scalable APIs.
    
    Skills Required: Python, React, SQL, Machine Learning
    Expected Hires: 10
    Minimum Hires: 2
    Joining Month: July 2026
    CTC: 25 LPA
    Bond Details: 1 year bond
    Additional Info: Looking for candidates who are passionate about scaling systems.
    Minimum CGPA: 7.5
    Branches: B.Tech in CSE, ECE, EE. M.Tech in Data Analytics.
    """
    pdf.multi_cell(0, 10, text)
    pdf.output("dummy_jnf.pdf")

def create_inf():
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Arial", size=12)
    text = """
    Internship Role: Data Science Intern
    Located in: Mumbai
    Work type: Onsite
    Duration: 6 months internship
    Start Date: 15-May-2026
    Expected Interns: 5
    Minimum Interns: 1
    Stipend: INR 50000 per month
    Internship Description:
    You will work with the data team to build predictive models and analyze user behavior.
    
    Skills Required: Python, TensorFlow, Deep Learning, SQL
    Additional Info: This is a pre-placement offer opportunity.
    Minimum CGPA: 8.0
    Branches: B.Tech in CSE, ECE. M.Tech in Data Analytics, Signal Processing.
    """
    pdf.multi_cell(0, 10, text)
    pdf.output("dummy_inf.pdf")

if __name__ == "__main__":
    create_jnf()
    create_inf()
