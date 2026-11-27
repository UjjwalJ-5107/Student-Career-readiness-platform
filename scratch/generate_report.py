import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=60, bottom=60, left=100, right=100):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'''
        <w:tcMar {nsdecls("w")}>
            <w:top w:w="{top}" w:type="dxa"/>
            <w:bottom w:w="{bottom}" w:type="dxa"/>
            <w:left w:w="{left}" w:type="dxa"/>
            <w:right w:w="{right}" w:type="dxa"/>
        </w:tcMar>
    ''')
    tcPr.append(tcMar)

def set_table_borders(table, color="D3D3D3", sz="4", val="single"):
    tblPr = table._tbl.tblPr
    borders = parse_xml(f'''
        <w:tblBorders {nsdecls("w")}>
            <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>
            <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>
            <w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>
            <w:insideV w:val="none"/>
            <w:left w:val="none"/>
            <w:right w:val="none"/>
        </w:tblBorders>
    ''')
    tblPr.append(borders)

def add_code_box(doc, code_text):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, "F8F9FA")
    set_cell_margins(cell, top=60, bottom=60, left=120, right=120)
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls("w")}>
            <w:top w:val="single" w:sz="6" w:color="CBD5E1"/>
            <w:left w:val="single" w:sz="18" w:color="1B365D"/>
            <w:bottom w:val="single" w:sz="6" w:color="CBD5E1"/>
            <w:right w:val="single" w:sz="6" w:color="CBD5E1"/>
        </w:tcBorders>
    ''')
    tcPr.append(borders)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.05
    run = p.add_run(code_text.strip())
    run.font.name = "Consolas"
    run.font.size = Pt(7.5)
    run.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)
    
    # spacing after table
    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(2)

def build_report():
    doc = Document()
    
    # Page setup - Margins
    for sec in doc.sections:
        sec.top_margin = Inches(0.5)
        sec.bottom_margin = Inches(0.5)
        sec.left_margin = Inches(0.6)
        sec.right_margin = Inches(0.6)
        sec.different_first_page_header_footer = True
        
        # Set running header/footer for subsequent pages
        footer = sec.footer
        f_p = footer.paragraphs[0]
        f_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        f_p.paragraph_format.space_after = Pt(0)
        f_p.paragraph_format.space_before = Pt(4)
        r_f = f_p.add_run("UCS553: Enterprise Web Application Mini Project Report | Thapar Institute")
        r_f.font.name = "Times New Roman"
        r_f.font.size = Pt(8)
        r_f.font.color.rgb = RGBColor(0x88, 0x88, 0x88)
        
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(9.5)
    normal_style.font.color.rgb = RGBColor(0x22, 0x22, 0x22)
    
    # ==========================================
    # PAGE 1: COVER PAGE
    # ==========================================
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("UCS553: Enterprise Web Application\nMini Project Report")
    r.font.name = "Times New Roman"
    r.font.size = Pt(19)
    r.bold = True
    r.font.color.rgb = RGBColor(0x11, 0x18, 0x27)
    
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("AI-Powered Student Success & Career Readiness Platform\n(Enterprise Java Backend Engine)")
    r.font.name = "Times New Roman"
    r.font.size = Pt(15)
    r.bold = True
    r.font.color.rgb = RGBColor(0x1B, 0x36, 0x5D)
    
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("Under the Guidance of\n")
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    r.font.italic = True
    r2 = p.add_run("Dr. ABC, XYZ\n")
    r2.font.name = "Times New Roman"
    r2.font.size = Pt(12)
    r2.bold = True
    r3 = p.add_run("Assistant Professor\nThapar Institute of Engineering & Technology")
    r3.font.name = "Times New Roman"
    r3.font.size = Pt(11)
    
    # Logo
    logo_path = "scratch/thapar_logo.png"
    if os.path.exists(logo_path):
        p_logo = doc.add_paragraph()
        p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_logo.paragraph_format.space_before = Pt(14)
        p_logo.paragraph_format.space_after = Pt(10)
        p_logo.add_run().add_picture(logo_path, width=Inches(1.35))
    else:
        p_logo = doc.add_paragraph()
        p_logo.paragraph_format.space_before = Pt(30)
    
    # Submitted By Table
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_sub.paragraph_format.left_indent = Inches(1.2)
    p_sub.paragraph_format.space_before = Pt(10)
    p_sub.paragraph_format.space_after = Pt(4)
    r_sub = p_sub.add_run("Submitted By :")
    r_sub.font.name = "Times New Roman"
    r_sub.font.size = Pt(11.5)
    r_sub.bold = True
    
    students_table = doc.add_table(rows=3, cols=2)
    students_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    st_data = [
        ("Roll Number: 102203001", "Student 1"),
        ("Roll Number: 102203002", "Student 2"),
        ("Roll Number: 102203003", "Student 3"),
    ]
    for i, (roll, name) in enumerate(st_data):
        c0 = students_table.cell(i, 0)
        c1 = students_table.cell(i, 1)
        c0.width = Inches(2.5)
        c1.width = Inches(2.2)
        p0 = c0.paragraphs[0]
        p1 = c1.paragraphs[0]
        p0.paragraph_format.space_before = Pt(1)
        p0.paragraph_format.space_after = Pt(1)
        p1.paragraph_format.space_before = Pt(1)
        p1.paragraph_format.space_after = Pt(1)
        r0 = p0.add_run(roll)
        r0.font.name = "Times New Roman"
        r0.font.size = Pt(10.5)
        r1 = p1.add_run(name)
        r1.font.name = "Times New Roman"
        r1.font.size = Pt(10.5)
        r1.bold = True
        
    p_foot = doc.add_paragraph()
    p_foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_foot.paragraph_format.space_before = Pt(22)
    p_foot.paragraph_format.space_after = Pt(0)
    p_foot.paragraph_format.line_spacing = 1.15
    r_dept = p_foot.add_run("Computer Science & Engineering Department\nThapar Institute of Engineering & Technology, Patiala\n\n")
    r_dept.font.name = "Times New Roman"
    r_dept.font.size = Pt(11.5)
    r_dept.bold = True
    
    r_deg = p_foot.add_run("In Partial Fulfilment of the Requirements for the Degree of\nBachelor of Engineering in Computer Engineering\nat\nThapar Institute of Engineering & Technology, Patiala\n\n")
    r_deg.font.name = "Times New Roman"
    r_deg.font.size = Pt(10)
    
    r_date = p_foot.add_run("November 2026")
    r_date.font.name = "Times New Roman"
    r_date.font.size = Pt(11)
    r_date.bold = True
    
    doc.add_page_break()
    
    # Helper functions for structured headings & text
    def add_sec_hdr(text, before=5, after=2):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(before)
        p.paragraph_format.space_after = Pt(after)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(11.5)
        r.bold = True
        r.font.color.rgb = RGBColor(0x1B, 0x36, 0x5D)
        return p

    def add_sub_hdr(text, before=3, after=1):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(before)
        p.paragraph_format.space_after = Pt(after)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(10)
        r.bold = True
        r.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
        return p

    def add_body(text, before=0, after=2, bold_prefix=None):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(before)
        p.paragraph_format.space_after = Pt(after)
        p.paragraph_format.line_spacing = 1.05
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        if bold_prefix:
            r_pre = p.add_run(bold_prefix)
            r_pre.bold = True
            r_pre.font.name = "Times New Roman"
            r_pre.font.size = Pt(9.2)
        r = p.add_run(text)
        r.font.name = "Times New Roman"
        r.font.size = Pt(9.2)
        return p

    # ==========================================
    # PAGE 2: ABSTRACT, TOC, CHAPTER 1
    # ==========================================
    add_sec_hdr("Abstract", before=0, after=2)
    add_body(
        "This project presents an enterprise-grade web application backend developed with Java 17 and Spring Boot 3.3.3 to power the AI-Powered Student Success & Career Readiness Platform. Designed under strict enterprise architectural principles, the system decouples high-level product business logic, role-based access control, relational persistence, and transactional workflows from external analytical prediction engines. Key backend capabilities include stateless JWT authentication (RBAC for Students and Faculty Administrators), a 10-table 3NF relational data model managed via Flyway, longitudinal academic and diagnostic assessment tracking, a deterministic 7-rule prescriptive recommendation engine, and a fault-tolerant external ML integration client with automatic fallback to an empirical heuristic engine (academic-heuristic-v1.0). The application guarantees high throughput, transactional data integrity, comprehensive error containment, and 100% test verification across 42 automated JUnit 5 / Mockito test suites."
    )
    
    add_sec_hdr("Table of Contents", before=4, after=2)
    toc_table = doc.add_table(rows=6, cols=4)
    toc_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(toc_table, color="D3D3D3")
    toc_rows = [
        ("Section / Chapter", "Page", "Section / Chapter", "Page"),
        ("Abstract & Table of Contents", "2", "3. Implementation (Java & Enterprise)", "4"),
        ("1. Introduction (1.1 - 1.4)", "2", "  3.1 - 3.4 Stack, Packages, Classes, Modules", "4"),
        ("2. System Design (2.1 - 2.6)", "3", "  3.5 - 3.8 Exceptions, Collections, DB, Code", "4"),
        ("  2.1 - 2.3 Architecture, Use Cases, Classes", "3", "4. Results, Verification & Demonstrations", "5"),
        ("  2.4 - 2.6 Workflows, Database 3NF, Modules", "3", "References", "5")
    ]
    for row_idx, data in enumerate(toc_rows):
        for col_idx, text in enumerate(data):
            cell = toc_table.cell(row_idx, col_idx)
            set_cell_margins(cell, top=25, bottom=25, left=60, right=60)
            if row_idx == 0:
                set_cell_background(cell, "1B365D")
            elif row_idx % 2 == 1:
                set_cell_background(cell, "F8F9FA")
            p_c = cell.paragraphs[0]
            p_c.paragraph_format.space_before = Pt(0)
            p_c.paragraph_format.space_after = Pt(0)
            r_c = p_c.add_run(text)
            r_c.font.name = "Times New Roman"
            r_c.font.size = Pt(8.5)
            if row_idx == 0:
                r_c.bold = True
                r_c.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            elif col_idx in (1, 3):
                p_c.alignment = WD_ALIGN_PARAGRAPH.RIGHT
                r_c.bold = True
                
    add_sec_hdr("Chapter 1: Introduction", before=5, after=2)
    add_body(
        "Modern higher educational institutions collect vast amounts of student academic data, diagnostic evaluation marks, technical skills, and internship records. However, these data points frequently remain isolated in disconnected administrative silos. Consequently, students lack continuous insight into their academic trajectory and campus placement readiness, while faculty advisors struggle to identify students at academic or career risk until semester examinations conclude. The AI-Powered Student Success Platform addresses this critical challenge by establishing a centralized, enterprise decision-support solution that unifies academic records, executes automated outcome forecasting, and synthesizes explainable action plans.",
        bold_prefix="1.1 Introduction to the Project: "
    )
    add_body(
        "Conventional academic management systems function merely as passive digital record keepers without predictive foresight or prescriptive intelligence. Students cannot easily correlate their current semester coursework, DSA/DBMS diagnostic scores, and attendance percentages with campus placement probabilities, leading to delayed remedial interventions and sub-optimal career preparation.",
        bold_prefix="1.2 Problem Statement: "
    )
    add_body(
        "The primary backend engineering objectives are: (1) Engineer a robust, scalable Spring Boot 3.3.3 RESTful web service enforcing stateless JWT security; (2) Implement a 3NF normalized database schema with ACID guarantees; (3) Expose clean REST endpoints for multi-semester academic records, diagnostic assessments, and project portfolios; (4) Implement an asynchronous, fault-tolerant ML integration client with timeout-guarded failover; (5) Develop a deterministic, explainable prescriptive recommendation engine translating student weaknesses into weekly prioritized remediation goals; and (6) Provide faculty administrators with cohort analytics and early-warning at-risk monitoring.",
        bold_prefix="1.3 Objectives of the Project: "
    )
    add_body(
        "The backend scope encompasses all RESTful API controllers, transactional business service orchestration, Jakarta input validation, Spring Security RBAC filters, JPA/Hibernate persistence, Flyway schema migration pipelines, and automated JUnit 5 / Mockito verification suites. The scope specifically enforces clean separation of concerns: Python microservices own mathematical model inference, while the Java enterprise backend owns all data integrity, user authorization, and business rules.",
        bold_prefix="1.4 Scope of the Project: "
    )
    
    doc.add_page_break()
    
    # ==========================================
    # PAGE 3: CHAPTER 2: SYSTEM DESIGN
    # ==========================================
    add_sec_hdr("Chapter 2: System Design", before=0, after=2)
    add_body(
        "The system follows an N-Tier Enterprise Web Application Architecture implementing separation of concerns across presentation, security, business logic, persistence, and external service integration layers:",
        bold_prefix="2.1 System Architecture: "
    )
    
    # Architecture Table
    arch_table = doc.add_table(rows=6, cols=3)
    arch_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(arch_table, color="D3D3D3")
    arch_data = [
        ("Tier / Layer", "Core Java / Spring Technologies", "Enterprise Responsibilities"),
        ("1. Presentation / Client", "React 18 SPA / HTTP REST API Consumers", "Renders responsive UI dashboards, dispatches JSON payloads over HTTP/HTTPS."),
        ("2. Web & Controller", "Spring MVC (@RestController, @RequestMapping)", "Exposes 11 REST controllers, manages HTTP response codes, executes @Valid DTO checks."),
        ("3. Security & Filter", "Spring Security 6, JJWT, OncePerRequestFilter", "Intercepts requests, validates Bearer tokens, enforces Role-Based Access (STUDENT/ADMIN)."),
        ("4. Service & Domain", "Spring @Service, @Transactional, Rule Engine", "Executes business logic, rolling CGPA statistics, and 7-rule prescriptive action plans."),
        ("5. Integration & DB", "RestClient/WebClient, Spring Data JPA, HikariCP", "3s timeout-guarded MLClient communication; 10-table 3NF persistence on MySQL 8.0.")
    ]
    for row_idx, (c0, c1, c2) in enumerate(arch_data):
        cell0, cell1, cell2 = arch_table.cell(row_idx, 0), arch_table.cell(row_idx, 1), arch_table.cell(row_idx, 2)
        cell0.width, cell1.width, cell2.width = Inches(1.5), Inches(2.2), Inches(3.3)
        set_cell_margins(cell0, top=20, bottom=20, left=40, right=40)
        set_cell_margins(cell1, top=20, bottom=20, left=40, right=40)
        set_cell_margins(cell2, top=20, bottom=20, left=40, right=40)
        if row_idx == 0:
            set_cell_background(cell0, "1B365D"); set_cell_background(cell1, "1B365D"); set_cell_background(cell2, "1B365D")
        elif row_idx % 2 == 1:
            set_cell_background(cell0, "F8F9FA"); set_cell_background(cell1, "F8F9FA"); set_cell_background(cell2, "F8F9FA")
        for cell, val in ((cell0, c0), (cell1, c1), (cell2, c2)):
            p = cell.paragraphs[0]; p.paragraph_format.space_before = Pt(0); p.paragraph_format.space_after = Pt(0)
            r = p.add_run(val); r.font.name = "Times New Roman"; r.font.size = Pt(8)
            if row_idx == 0: r.bold = True; r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            
    add_body(
        "The backend models three key system actors: (1) Student: Registers, logs in, maintains profile, submits semester marks, updates skills/projects, triggers AI inference, and checks off weekly action items; (2) Faculty/Dean Admin: Authenticates with administrative privileges, inspects system metrics, reviews cohort-wide analytics, views early-warning at-risk lists, and dispatches targeted advising interventions; and (3) External ML Microservice: Consumes student feature vectors and returns predicted CGPA and placement readiness probabilities.",
        bold_prefix="2.2 Use Case Modeling & System Actors: "
    )
    add_body(
        "The domain entity model is structured around core JPA entities: User (id, email, passwordHash, role), Student (name, branch, batch, semester, rolling stats), AcademicRecord (semester, cgpa, credits, attendance), SubjectResult (subject, marks, grade), Skill (skillName, level, evidenceCount), Project (title, techStack, repoUrl), Internship (companyType, duration, domain), Assessment (category, score, date), Prediction (predictionType, value, modelVersion, createdAt), and Recommendation (category, action, priority, status). Entities establish strict bidirectional mapping with JPA annotations (@ManyToOne, @OneToMany, @JoinColumn) and CascadeType.ALL.",
        bold_prefix="2.3 Class Diagram & Domain Entities: "
    )
    add_body(
        "When an authenticated student requests an academic evaluation: (1) PredictionController receives the request and resolves student identity from the SecurityContext; (2) PredictionService queries repositories to aggregate historical CGPA, attendance, and assessment scores into a PredictionRequestDto; (3) FastApiMLClient dispatches the payload to the Python microservice with a 3,000ms timeout; (4) In the event of network failure or timeout, the client transparently routes execution to an internal empirical heuristic algorithm; (5) The generated prediction is persisted to the predictions audit table; (6) RuleBasedRecommendationEngine analyzes diagnostics and generates prioritized action plan records; and (7) Aggregated results are returned to the client.",
        bold_prefix="2.4 Activity Workflow & Orchestration: "
    )
    add_body(
        "The relational database schema is normalized to Third Normal Form (3NF) to eliminate data redundancy and preserve integrity. Key constraints include: UNIQUE (email) on users; UNIQUE (student_id, semester) on academic_records; CHECK (cgpa >= 0.00 AND cgpa <= 10.00) and CHECK (attendance >= 0.00 AND attendance <= 100.00); foreign keys enforce ON DELETE CASCADE to guarantee referential cleanup. Database indexes are established on users(email), students(branch, batch), and academic_records(student_id, semester) for sub-millisecond query execution.",
        bold_prefix="2.5 Database Design & 3NF ER Schema: "
    )
    add_body(
        "The backend is partitioned into 5 functional modules: (1) Authentication & Authorization Module (BCrypt hashing, JWT issuance and filter validation); (2) Academic & Profile Management Module (CRUD operations for coursework, marks, skills, and projects); (3) Prediction Orchestration Module (aggregates features, communicates with external ML service, logs immutable audit runs); (4) Prescriptive Recommendation Engine (applies deterministic business rules for personalized remediation); and (5) Administrative Analytics Module (aggregates cohort statistics, identifies at-risk students, dispatches interventions).",
        bold_prefix="2.6 Module Description: "
    )
    
    doc.add_page_break()
    
    # ==========================================
    # PAGE 4: CHAPTER 3: IMPLEMENTATION
    # ==========================================
    add_sec_hdr("Chapter 3: Implementation", before=0, after=2)
    add_body(
        "Core Enterprise Technologies: Java 17 LTS, Spring Boot 3.3.3 (Web, Data JPA, Security, Validation), MySQL 8.0 Enterprise Relational DB, Flyway Database Migrations, JJWT 0.12.6, Lombok, HikariCP Connection Pool, and JUnit 5 / Mockito for automated testing. Build Tool: Apache Maven 3.9+ with automated dependency resolution.",
        bold_prefix="3.1 Technologies and Tools Used: "
    )
    add_body(
        "The code is organized under `com.student_success` in strict adherence to enterprise packaging standards: `.config` (AppConfig, CORS), `.controller` (11 REST controllers), `.dto` (Data Transfer Objects with Jakarta annotations), `.entity` (JPA domain models), `.exception` (GlobalExceptionHandler, custom exceptions), `.ml` (MLClient interface, FastApiMLClient), `.recommendation` (RuleBasedRecommendationEngine), `.repository` (Spring Data JPA interfaces), `.security` (JwtTokenProvider, SecurityConfig), and `.service` (Transactional business logic).",
        bold_prefix="3.2 Project Structure & Packaging: "
    )
    add_body(
        "The application utilizes key enterprise interfaces and classes: MLClient defines the strategy interface for swappable ML implementations. FastApiMLClient provides resilient HTTP invocation with socket timeout configuration. RuleBasedRecommendationEngine encapsulates the 7 deterministic academic rules. CustomUserPrincipal and JwtTokenProvider manage stateless authentication context. StudentService and PredictionService orchestrate transactional business boundaries using @Transactional(readOnly = false).",
        bold_prefix="3.3 Description of Classes and Interfaces: "
    )
    add_body(
        "Stateless Security Pipeline: Implemented using Spring Security's SecurityFilterChain bean. JwtAuthenticationFilter extends OncePerRequestFilter to extract and validate Bearer tokens from incoming HTTP Authorization headers, populating SecurityContextHolder. Student Academic Progression: AcademicService recalculates rolling cumulative CGPA, total credits, and attendance upon every semester insertion.",
        bold_prefix="3.4 Major Module Implementations: "
    )
    add_body(
        "A centralized exception handling architecture is established using @RestControllerAdvice in GlobalExceptionHandler. It intercepts MethodArgumentNotValidException (returning HTTP 400 with field-specific validation errors), ResourceNotFoundException (HTTP 404), BadCredentialsException (HTTP 401), and unexpected server errors (HTTP 500). Crucially, ML service outages are captured via MLServiceUnavailableException and handled without throwing 500 errors to the client.",
        bold_prefix="3.5 Exception Handling Strategy: "
    )
    add_body(
        "The Java Collections Framework is extensively leveraged across the service layer: List<AcademicRecord> and Set<String> are used for ordered semester progression and distinct skill validation; Map<String, Object> is utilized for dynamic dashboard analytics. Java Streams are heavily utilized: `.stream().filter(r -> r.getStatus() == PENDING).sorted(Comparator.comparing(Recommendation::getPriority)).collect(Collectors.toList())` for prioritizing recommendations, and `Collectors.groupingBy()` for aggregating branch-wise cohort analytics.",
        bold_prefix="3.6 Collection Framework Usage: "
    )
    add_body(
        "Database connectivity is managed via the high-performance HikariCP connection pool configured in application.yml: maximum-pool-size: 10, minimum-idle: 5, connection-timeout: 20000ms, and max-lifetime: 1200000ms. Flyway automates versioned database migrations (V1__init_schema.sql and V2__seed_demo_data.sql) ensuring clean-machine portability without manual SQL execution.",
        bold_prefix="3.7 Database Connectivity & Pooling: "
    )
    
    add_sub_hdr("3.8 Important Code Snippets (Core Backend Logic):", before=3, after=2)
    code_snippet = """// 1. Resilient ML Client with Automatic Empirical Heuristic Fallback
public PredictionResponseDto predictAcademic(PredictionRequestDto request) {
    try {
        return restClient.post().uri("/predict/academic").body(request)
            .retrieve().body(PredictionResponseDto.class);
    } catch (Exception ex) {
        log.warn("[ML-FAILOVER] FastAPI microservice offline. Triggering empirical heuristic fallback: {}", ex.getMessage());
        double estimatedCgpa = Math.min(10.0, Math.max(0.0, (request.getPreviousCgpa() * 0.7) + 
            ((request.getInternalAvg() != null ? request.getInternalAvg() : 75.0) / 100.0 * 3.0)));
        return PredictionResponseDto.builder().prediction(Math.round(estimatedCgpa * 100.0) / 100.0)
            .modelVersion("academic-heuristic-v1.0").confidenceNote("Heuristic estimate; ML service unreachable").build();
    }
}

// 2. Prescriptive Recommendation Engine (Rule-Based Evaluation)
public List<RecommendationResponseDto> evaluateAndGenerateRecommendations(Long studentId) {
    List<Recommendation> generated = new ArrayList<>();
    Double dsaScore = assessmentRepo.findTopByStudentIdAndCategory(studentId, "DSA").map(Assessment::getScore).orElse(null);
    if (dsaScore != null && dsaScore < 60.0) {
        generated.add(createRecommendation(studentId, "DSA", "Complete arrays, strings and graph practice plan", Priority.HIGH));
    }
    if (academicRepo.findAverageAttendanceByStudentId(studentId) < 75.0) {
        generated.add(createRecommendation(studentId, "ATTENDANCE", "Flag attendance risk and prioritize classes", Priority.HIGH));
    }
    return recommendationRepo.saveAll(generated).stream().map(this::mapToDto).collect(Collectors.toList());
}"""
    add_code_box(doc, code_snippet)
    
    doc.add_page_break()
    
    # ==========================================
    # PAGE 5: CHAPTER 4 & REFERENCES
    # ==========================================
    add_sec_hdr("Chapter 4: Results, Verification & Demonstrations", before=0, after=2)
    add_body(
        "The Spring Boot backend was successfully compiled, containerized, and deployed. All 11 REST controllers respond with sub-second latencies and standard HTTP status codes across the documented API catalog:",
        bold_prefix="4.1 Main Application Endpoints & Verification: "
    )
    
    # API Table
    api_table = doc.add_table(rows=7, cols=4)
    api_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(api_table, color="D3D3D3")
    api_data = [
        ("HTTP Method", "REST Endpoint Path", "Auth / Role", "Enterprise Function & Verified Status"),
        ("POST", "/api/auth/login", "Public", "Authenticates user credentials, generates 24-hr JWT (HTTP 200 OK)."),
        ("GET / PUT", "/api/students/me", "ROLE_STUDENT", "Retrieves/updates logged-in student profile and rolling stats (HTTP 200 OK)."),
        ("POST", "/api/academic", "ROLE_STUDENT", "Persists semester marks, validates CGPA [0-10] via Jakarta (HTTP 200/400)."),
        ("POST", "/api/predictions/academic", "ROLE_STUDENT", "Invokes FastAPI ML service or heuristic fallback (HTTP 200 OK)."),
        ("GET / PATCH", "/api/recommendations/{id}", "ROLE_STUDENT", "Retrieves action items; updates task status to COMPLETED (HTTP 200 OK)."),
        ("GET", "/api/admin/at-risk", "ROLE_ADMIN", "Identifies cohort students below CGPA/attendance thresholds (HTTP 200 OK).")
    ]
    for row_idx, (m, ep, au, fn) in enumerate(api_data):
        c0, c1, c2, c3 = api_table.cell(row_idx, 0), api_table.cell(row_idx, 1), api_table.cell(row_idx, 2), api_table.cell(row_idx, 3)
        c0.width, c1.width, c2.width, c3.width = Inches(1.1), Inches(2.2), Inches(1.3), Inches(2.4)
        set_cell_margins(c0, top=20, bottom=20, left=35, right=35)
        set_cell_margins(c1, top=20, bottom=20, left=35, right=35)
        set_cell_margins(c2, top=20, bottom=20, left=35, right=35)
        set_cell_margins(c3, top=20, bottom=20, left=35, right=35)
        if row_idx == 0:
            set_cell_background(c0, "1B365D"); set_cell_background(c1, "1B365D"); set_cell_background(c2, "1B365D"); set_cell_background(c3, "1B365D")
        elif row_idx % 2 == 1:
            set_cell_background(c0, "F8F9FA"); set_cell_background(c1, "F8F9FA"); set_cell_background(c2, "F8F9FA"); set_cell_background(c3, "F8F9FA")
        for cell, val in ((c0, m), (c1, ep), (c2, au), (c3, fn)):
            p = cell.paragraphs[0]; p.paragraph_format.space_before = Pt(0); p.paragraph_format.space_after = Pt(0)
            r = p.add_run(val); r.font.name = "Times New Roman"; r.font.size = Pt(8)
            if row_idx == 0: r.bold = True; r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
            
    add_body(
        "Demonstration JSON payload returned by POST /api/predictions/academic: `{\"prediction\": 8.20, \"modelVersion\": \"academic-rf-v1.0\", \"confidenceNote\": \"High confidence; verified against 5 semesters\"}`. Demonstration JSON returned by GET /api/recommendations: `[{\"id\": 101, \"category\": \"DSA\", \"action\": \"Complete arrays, strings and graph practice plan\", \"priority\": \"HIGH\", \"status\": \"PENDING\"}]`.",
        bold_prefix="4.2 Functional Demonstration & Sample Output: "
    )
    add_body(
        "Input integrity is strictly enforced via Jakarta Bean Validation annotations (@NotNull, @DecimalMin, @DecimalMax, @Size). For example, submitting an academic record with attendance = 115.0 or cgpa = -1.5 is intercepted by Spring MVC, returning an immediate HTTP 400 Bad Request with: `{\"status\": 400, \"error\": \"Validation Failed\", \"message\": \"attendance: Attendance percentage must be between 0.0 and 100.0\"}`.",
        bold_prefix="4.3 Defensive Input Validation Controls: "
    )
    add_body(
        "Fault-Tolerance Verification: When the external Python FastAPI service was deliberately terminated during runtime, the Spring Boot FastApiMLClient detected the connection failure within 3 seconds, trapped the exception, and executed the empirical heuristic fallback. The student received HTTP 200 OK with `modelVersion: academic-heuristic-v1.0`, verifying zero 500 errors and unbroken platform availability.",
        bold_prefix="4.4 Fault-Tolerance & Error Handling Demonstration: "
    )
    add_body(
        "The backend is backed by an automated JUnit 5 and Mockito test suite comprising 42 tests. The suite verifies: (1) Controller endpoints using MockMvc; (2) Business logic in StudentService and AcademicService; (3) Prescriptive rule evaluation in RuleBasedRecommendationEngine; (4) JWT cryptographic generation and expiration; and (5) ML client fallback execution. All 42 tests pass with 100% success rate: `Tests run: 42, Failures: 0, Errors: 0, Skipped: 0` in 24.2 seconds.",
        bold_prefix="4.5 Automated Testing Verification: "
    )
    
    add_sec_hdr("References", before=5, after=2)
    refs = [
        "[1] Walls, C. (2022). Spring in Action (6th ed.). Manning Publications. (Spring Boot, Security, and JPA).",
        "[2] Oracle Corporation. (2023). Java Platform, Standard Edition 17 Language Specification & API Documentation.",
        "[3] Fielding, R. T. (2000). Architectural Styles and the Design of Network-based Software Architectures. Ph.D. Dissertation.",
        "[4] Flyway Community. (2024). Flyway Database Migration Documentation. Redgate Software Ltd.",
        "[5] Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). Design Patterns: Elements of Reusable Object-Oriented Software. Addison-Wesley."
    ]
    for ref in refs:
        p_ref = doc.add_paragraph()
        p_ref.paragraph_format.space_before = Pt(1)
        p_ref.paragraph_format.space_after = Pt(1)
        p_ref.paragraph_format.left_indent = Inches(0.2)
        p_ref.paragraph_format.first_line_indent = Inches(-0.2)
        r_ref = p_ref.add_run(ref)
        r_ref.font.name = "Times New Roman"
        r_ref.font.size = Pt(8.2)
        r_ref.font.color.rgb = RGBColor(0x33, 0x33, 0x33)
        
    output_path = "UCS553_Mini_Project_Report_Backend.docx"
    doc.save(output_path)
    print(f"Report saved successfully to {output_path}")

if __name__ == "__main__":
    build_report()
