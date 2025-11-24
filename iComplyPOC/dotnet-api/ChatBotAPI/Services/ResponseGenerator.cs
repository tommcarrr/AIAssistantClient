using ChatBotAPI.Models;

namespace ChatBotAPI.Services;

/// <summary>
/// Generates simulated UK dental compliance responses with realistic content.
/// This is a mock implementation that uses hardcoded responses for POC/testing.
/// For production, replace with AzureResponseGenerator that uses Azure Cognitive Search + Azure OpenAI.
/// </summary>
/// <remarks>
/// To switch to Azure-powered responses, update Program.cs:
/// <code>
/// // Change from:
/// builder.Services.AddScoped&lt;IResponseGenerator, ResponseGenerator&gt;();
/// // To:
/// builder.Services.AddScoped&lt;IResponseGenerator, AzureResponseGenerator&gt;();
/// </code>
/// </remarks>
public class ResponseGenerator : IResponseGenerator
{
    private static readonly Random _random = new();

    private static readonly List<ComplianceTopic> _topics = new()
    {
        new ComplianceTopic
        {
            Name = "CQC Essential Standards",
            Content = @"# CQC Essential Standards for Dental Practices

The Care Quality Commission (CQC) regulates dental practices in England under the **Health and Social Care Act 2008**. Here are the key standards:

## Five Key Questions

1. **Safe** - Are patients protected from harm?
2. **Effective** - Does care achieve good outcomes?
3. **Caring** - Are staff compassionate and respectful?
4. **Responsive** - Are services organised for patient needs?
5. **Well-led** - Is the practice well-managed?

### Key Requirements

- Maintain comprehensive clinical governance systems
- Ensure all staff receive appropriate training and supervision
- Follow HTM 01-05 decontamination protocols
- Keep accurate patient records for minimum 10 years
- Have appropriate insurance and indemnity cover

Regular CQC inspections assess compliance across all these domains.",
            FollowUpQuestions = new()
            {
                "Would you like to know more about CQC inspection preparation?",
                "Should I explain HTM 01-05 requirements in detail?",
                "Do you need guidance on clinical governance systems?",
                "Would you like information about staff training requirements?"
            },
            Documents = new()
            {
                "CQC Essential Standards of Quality and Safety",
                "Health and Social Care Act 2008 (Regulated Activities) Regulations 2014",
                "CQC Inspection Framework for Dental Practices"
            }
        },
        new ComplianceTopic
        {
            Name = "HTM 01-05 Decontamination",
            Content = @"# HTM 01-05 Decontamination Guidelines

HTM 01-05 is the **Health Technical Memorandum** that sets the standard for decontamination in primary care dental practices.

## Core Principles

### Three-Stage Process

1. **Cleaning** - Removal of contamination and debris
2. **Disinfection** - Reduction of viable microorganisms
3. **Sterilisation** - Complete destruction of all microorganisms

## Key Requirements

- Dedicated decontamination room with clear dirty-to-clean workflow
- Validated sterilisation equipment (autoclave with data logging)
- Daily automatic control tests (ACT) and weekly vacuum tests
- Use of personal protective equipment (PPE)
- Quarterly validation and annual equipment servicing

### Documentation

All decontamination processes must be **documented and auditable**, including equipment tests, maintenance records, and staff training.",
            FollowUpQuestions = new()
            {
                "Do you need help setting up a decontamination room?",
                "Would you like information about autoclave testing procedures?",
                "Should I explain the difference between Type B and Type N autoclaves?",
                "Do you need guidance on decontamination staff training?"
            },
            Documents = new()
            {
                "HTM 01-05 Decontamination in Primary Care Dental Practices",
                "BS EN ISO 15883 - Washer-disinfectors",
                "BS EN 13060 - Small Steam Sterilizers"
            }
        },
        new ComplianceTopic
        {
            Name = "GDPR and Patient Data",
            Content = @"# GDPR Compliance in Dental Practice

The **General Data Protection Regulation (GDPR)** and UK Data Protection Act 2018 govern how dental practices handle patient information.

## Key Principles

- **Lawfulness, fairness and transparency** in data processing
- **Purpose limitation** - data used only for specified purposes
- **Data minimisation** - collect only necessary information
- **Accuracy** - keep patient records up to date
- **Storage limitation** - retain records appropriately
- **Integrity and confidentiality** - secure data protection

## Patient Rights

Patients have the right to:
- Access their records (Subject Access Request - SAR)
- Rectification of inaccurate data
- Erasure in certain circumstances
- Data portability
- Object to processing

### Record Retention

- **Adult records**: 10 years after last treatment
- **Children's records**: Until 25th birthday or 26 years if 17 at completion
- **NHS records**: Follow NHS Records Management Code of Practice",
            FollowUpQuestions = new()
            {
                "How should we handle Subject Access Requests?",
                "What security measures are required for patient data?",
                "Do you need a GDPR-compliant consent form template?",
                "Should I explain data breach notification requirements?"
            },
            Documents = new()
            {
                "GDPR - General Data Protection Regulation",
                "UK Data Protection Act 2018",
                "ICO Guide to GDPR for Dental Practices",
                "NHS Records Management Code of Practice"
            }
        },
        new ComplianceTopic
        {
            Name = "NHS Dental Contracts",
            Content = @"# NHS Dental Contract Requirements

NHS dental practices in England operate under contract with NHS England, with specific requirements and obligations.

## Contract Types

### Current System

- **Units of Dental Activity (UDA)** - Bands 1, 2, and 3
- Band 1 (1 UDA): Examination, scale and polish
- Band 2 (3 UDAs): Fillings, extractions, root canal
- Band 3 (12 UDAs): Crowns, bridges, dentures

### Contract Reform

NHS England is implementing a **reformed contract** focusing on:
- Prevention and oral health improvement
- Capitation-based payments
- Quality metrics and outcomes
- Reduced administrative burden

## Clinical Requirements

- Maintain detailed clinical records in accordance with **FGDP Standards**
- Complete NHS FP17 forms accurately and timely
- Offer appropriate clinical examination intervals
- Provide preventative advice and oral health education",
            FollowUpQuestions = new()
            {
                "What changes are coming in NHS contract reform?",
                "How do I calculate UDAs correctly?",
                "What are the requirements for FP17 completion?",
                "Do you need guidance on NHS patient charges?"
            },
            Documents = new()
            {
                "NHS Dental Contract Reform Programme",
                "Statement of Financial Entitlements (SFE)",
                "NHS Dental Services Manual",
                "FGDP Standards in Dentistry"
            }
        },
        new ComplianceTopic
        {
            Name = "Clinical Governance",
            Content = @"# Clinical Governance in Dental Practice

Clinical governance is a **framework for accountability** to ensure high-quality, safe patient care.

## Seven Pillars of Clinical Governance

1. **Clinical effectiveness** - Evidence-based practice
2. **Risk management** - Identifying and managing risks
3. **Patient and public involvement** - Seeking feedback
4. **Staff management and performance** - Training and appraisal
5. **Clinical audit** - Monitoring and improving care
6. **Education and training** - CPD and competency
7. **Use of information** - Data to drive improvement

## Key Components

### Clinical Audit Cycle
- **Plan** - Identify audit topic and standards
- **Do** - Collect data on current practice
- **Study** - Analyse results against standards
- **Act** - Implement improvements and re-audit

### Risk Management

Maintain registers for:
- Significant events and incidents
- Complaints and concerns
- Near misses
- Equipment failures

All incidents should be **investigated, learned from, and acted upon**.",
            FollowUpQuestions = new()
            {
                "How do I set up a clinical audit programme?",
                "What significant events should be reported?",
                "Do you need help creating a risk register?",
                "Should I explain the incident reporting process?"
            },
            Documents = new()
            {
                "BDA Good Practice Clinical Governance Guidelines",
                "NHS Clinical Governance Framework",
                "FGDP Clinical Audit Toolkit for Dentistry"
            }
        },
        new ComplianceTopic
        {
            Name = "Prescription Requirements",
            Content = @"# Prescription Writing Regulations for Dentists

Dentists must follow strict regulations when prescribing medications under the **Medicines Act 1968** and **Human Medicines Regulations 2012**.

## Legal Requirements

### Every Prescription Must Include

- Patient's **full name and address**
- Age (if under 12 years)
- Date of prescription
- Drug name, form, and strength
- Dose and frequency
- Quantity to be supplied
- Dentist's signature and address
- Dentist's GDC registration number

## Controlled Drugs

Schedule 2 and 3 controlled drugs require:
- Total quantity in **both words and figures**
- Prescription valid for 28 days only
- Cannot be repeat prescriptions
- Must be written **indelibly** (ink or typed)

### Common Dental Prescriptions

- **Analgesics**: Ibuprofen, Paracetamol
- **Antibiotics**: Amoxicillin, Metronidazole
- **Controlled drugs**: Diazepam (anxiety), Tramadol (pain)

Always check **BNF (British National Formulary)** for current guidance and patient allergies before prescribing.",
            FollowUpQuestions = new()
            {
                "What antibiotics can dentists prescribe in the UK?",
                "How do I handle controlled drug prescriptions?",
                "Do you need guidance on antibiotic stewardship?",
                "Should I explain prescription pad security requirements?"
            },
            Documents = new()
            {
                "British National Formulary (BNF)",
                "Human Medicines Regulations 2012",
                "GDC Standards for the Dental Team - Prescribing",
                "FGDP Antimicrobial Prescribing Guidance"
            }
        },
        new ComplianceTopic
        {
            Name = "Medical Devices Regulations",
            Content = @"# Medical Devices Regulations (MDR) for Dental Practices

Dental practices must comply with **UK MDR 2002** (as amended) and EU MDR 2017/745 for CE-marked devices.

## Key Requirements

### Device Classification

- **Class I**: Low risk (mouth mirrors, impression trays)
- **Class IIa**: Medium risk (temporary filling materials)
- **Class IIb**: Higher risk (bone cements, dental implants)
- **Class III**: Highest risk (devices with medicines)

### Practice Responsibilities

- Only use **CE-marked or UKCA-marked** devices
- Maintain device inventory and documentation
- Report serious incidents to MHRA
- Follow manufacturers' instructions for use (IFU)
- Ensure staff training on device use

## Vigilance System

Report to **MHRA** any incidents involving:
- Death or serious deterioration in health
- Device malfunction or deterioration
- Inadequate labelling or instructions

### Custom-Made Devices

Dental laboratories creating custom devices (crowns, bridges, dentures) must:
- Issue a statement of conformity
- Maintain technical documentation
- Have quality management system",
            FollowUpQuestions = new()
            {
                "How do I report a device incident to MHRA?",
                "What documentation is needed for custom-made devices?",
                "Do you need help setting up a device inventory system?",
                "Should I explain the differences between CE and UKCA marking?"
            },
            Documents = new()
            {
                "UK Medical Devices Regulations 2002",
                "EU Medical Devices Regulation (MDR) 2017/745",
                "MHRA Guidance for Dental Practices",
                "ISO 13485 Quality Management Systems for Medical Devices"
            }
        },
        new ComplianceTopic
        {
            Name = "Staff Training and CPD",
            Content = @"# Staff Training and Continuing Professional Development

All dental team members must maintain **competency through ongoing training** and professional development.

## GDC CPD Requirements

### Dentists
- **250 hours** over 5-year cycle
- Including **100 hours verifiable CPD**
- Cover all four areas: A, B, C, D
  - A: Clinical
  - B: Communication, management, leadership
  - C: Professionalism, ethics, law
  - D: Risk management, patient safety

### Dental Care Professionals (DCPs)
- **150 hours** over 5-year cycle
- Including **50 hours verifiable CPD**
- Must be relevant to scope of practice

## Mandatory Training

All staff should complete:
- **Basic Life Support (BLS)** - Annual refresh
- **Medical emergencies** - Annual training
- **Safeguarding children and adults** - Every 3 years
- **Infection prevention and control** - Annual
- **Radiation protection** - Every 5 years (if applicable)
- **Fire safety** - Annual

### Staff Records

Maintain evidence of:
- Training certificates
- Competency assessments
- Annual appraisals
- Professional indemnity",
            FollowUpQuestions = new()
            {
                "What CPD courses count towards GDC requirements?",
                "How do I evidence CPD hours effectively?",
                "Do you need a staff training record template?",
                "Should I explain the different CPD categories?"
            },
            Documents = new()
            {
                "GDC Enhanced CPD Guidance",
                "Resuscitation Council UK Guidelines",
                "NHS Safeguarding Training Requirements",
                "FGDP Standards for the Dental Team"
            }
        },
        new ComplianceTopic
        {
            Name = "Infection Prevention and Control",
            Content = @"# Infection Prevention and Control (IPC)

Dental practices must have robust **IPC procedures** to protect patients and staff from cross-infection.

## Standard Infection Control Precautions (SICPs)

1. **Hand hygiene** - WHO 5 moments
2. **Personal protective equipment (PPE)** - Appropriate selection
3. **Safe disposal of sharps** - Secure containers
4. **Environmental cleanliness** - Regular cleaning schedules
5. **Decontamination of equipment** - HTM 01-05 compliance
6. **Safe management of linen** - If applicable
7. **Respiratory and cough hygiene** - Patient and staff
8. **Safe management of blood and body fluid spillages**

## Key Requirements

### Surgery Environment

- Clinical areas must be **visibly clean** and decontaminated between patients
- Use single-use items where possible
- Minimise clutter on work surfaces
- Maintain clean/dirty zone separation

### Water Safety

- **Legionella** risk assessment and control
- Regular flushing of waterlines
- Testing of dental unit waterlines
- Temperature monitoring

### Vaccination

Staff should be vaccinated against:
- Hepatitis B
- Measles, mumps, rubella (MMR)
- Varicella (chickenpox)
- Seasonal influenza
- COVID-19",
            FollowUpQuestions = new()
            {
                "How do I create an infection control policy?",
                "What's required for legionella testing?",
                "Do you need a surgery cleaning schedule template?",
                "Should I explain sharps injury procedures?"
            },
            Documents = new()
            {
                "HTM 01-05 Decontamination Guidelines",
                "Health Protection Scotland IPC Manual",
                "CDC Guidelines for Infection Control in Dental Settings",
                "HSE Legionella Control Guidance"
            }
        },
        new ComplianceTopic
        {
            Name = "Record Keeping Standards",
            Content = @"# Clinical Record Keeping Standards

Comprehensive, accurate **clinical records** are essential for patient care and legal protection.

## Legal Requirements

Records must be:
- **Contemporaneous** - Written at time of treatment
- **Accurate** - Factual and objective
- **Complete** - All relevant information
- **Legible** - Clear and readable
- **Signed and dated** - By treating clinician
- **Secure** - Confidentially maintained

## Essential Record Content

### Initial Assessment
- Medical history and medications
- Social history (smoking, alcohol)
- Dental history and presenting complaint
- Clinical examination findings
- Special investigations (radiographs, tests)
- Diagnosis and treatment options discussed
- Treatment plan agreed with patient

### Each Attendance
- Date of appointment
- Treatment provided (tooth notation)
- Materials used (including batch numbers)
- Anaesthetic type and amount
- Radiographs taken
- Prescriptions issued
- Patient advice given
- Next appointment or review

## Consent Documentation

Record evidence that patient:
- Received adequate information
- Had opportunity to ask questions
- Understood treatment and alternatives
- Gave **valid consent** to proceed",
            FollowUpQuestions = new()
            {
                "What tooth notation system should I use?",
                "How detailed should treatment notes be?",
                "Do you need a consent form template?",
                "Should I explain electronic vs paper records requirements?"
            },
            Documents = new()
            {
                "FGDP Clinical Examination and Record Keeping Standards",
                "GDC Standards for the Dental Team",
                "MDU Guidance on Record Keeping",
                "NHS Records Management Code of Practice"
            }
        },
        new ComplianceTopic
        {
            Name = "Health and Safety at Work",
            Content = @"# Health and Safety Requirements for Dental Practices

Under the **Health and Safety at Work Act 1974**, practices must ensure safety of staff, patients, and visitors.

## Key Responsibilities

### Risk Assessments

Required for:
- **COSHH** - Hazardous substances (mercury, chemicals)
- **Manual handling** - Lifting equipment, patients
- **DSE** - Display screen equipment use
- **Fire safety** - Evacuation procedures
- **Violence and aggression** - Dealing with difficult situations
- **Slips, trips, and falls** - Environmental hazards
- **Sharps** - Needlestick injury prevention

### Health and Safety Policy

Practices with **5+ employees** must have written policy covering:
- Employer and employee responsibilities
- Arrangements for managing health and safety
- Risk assessment procedures
- Training requirements
- Emergency procedures

## Occupational Health

### Needlestick Injuries

Clear protocol required:
1. **Encourage bleeding** - Wash with soap and water
2. **Report immediately** - To designated person
3. **Risk assessment** - Check source patient status
4. **Seek medical advice** - Within 1 hour if possible
5. **Document incident** - In accident book
6. **Follow-up** - Testing and vaccination if needed

### Stress Management

Employers must:
- Assess workplace stress risks
- Act on findings to reduce stress
- Support affected employees",
            FollowUpQuestions = new()
            {
                "How do I conduct a COSHH assessment?",
                "What should be in the accident book?",
                "Do you need a fire evacuation procedure template?",
                "Should I explain the HSE inspection process?"
            },
            Documents = new()
            {
                "Health and Safety at Work Act 1974",
                "COSHH Regulations 2002",
                "HSE Guidance for Dental Practices",
                "BDA Health and Safety in Dental Practice Guide"
            }
        },
        new ComplianceTopic
        {
            Name = "Radiation Protection",
            Content = @"# Ionising Radiation Regulations (IRR17) for Dentistry

Dental practices using **radiography equipment** must comply with IRR17 and IR(ME)R18 regulations.

## Key Roles

### Radiation Protection Supervisor (RPS)
- Day-to-day compliance with local rules
- Supervises work with radiation
- Usually practice manager or senior dentist

### Radiation Protection Adviser (RPA)
- External specialist providing expert advice
- Must be appointed and consulted
- Reviews systems and procedures

### Referrer and Practitioner
- **Referrer** - Can request radiographs
- **Practitioner** - Justifies each exposure
- Often the same person (dentist)

### Operator
- Person taking the radiograph
- Must be adequately trained

## Legal Requirements

- Written **local rules** displayed near equipment
- Risk assessment completed
- Equipment testing and maintenance records
- Quality assurance programme
- Staff training records and dose monitoring
- Controlled area designation

### Dose Limitation

- Keep exposures **As Low As Reasonably Practicable (ALARP)**
- Use rectangular collimation
- Follow FGDP selection criteria for radiographs
- Avoid unnecessary repeat exposures",
            FollowUpQuestions = new()
            {
                "Do I need dose monitoring for dental staff?",
                "What should be in the local rules?",
                "How often should equipment be tested?",
                "Should I explain the FGDP selection criteria?"
            },
            Documents = new()
            {
                "Ionising Radiation Regulations 2017 (IRR17)",
                "Ionising Radiation (Medical Exposure) Regulations 2018 (IR(ME)R18)",
                "FGDP Selection Criteria for Dental Radiography",
                "BDA Radiation Protection Guidance"
            }
        },
        new ComplianceTopic
        {
            Name = "Safeguarding Children and Adults",
            Content = @"# Safeguarding Responsibilities in Dental Practice

Dental professionals have a **duty to safeguard** vulnerable patients under the Care Act 2014 and Children Act 2004.

## Recognition of Abuse

### Types of Abuse

**Children:**
- Physical abuse
- Emotional abuse
- Sexual abuse
- Neglect (including dental neglect)

**Adults at Risk:**
- Physical abuse
- Psychological abuse
- Financial abuse
- Sexual abuse
- Neglect and acts of omission
- Discriminatory abuse
- Organisational abuse

### Dental Indicators

Be alert to:
- Unexplained injuries, especially facial/oral
- Delayed presentation for trauma
- Inconsistent explanations for injuries
- Evidence of neglect (untreated decay, poor oral hygiene)
- Fearful or withdrawn behavior
- Disclosure by patient

## Action Required

If you suspect abuse:

1. **Record** - Document concerns objectively
2. **Discuss** - With safeguarding lead (if safe to do so)
3. **Refer** - Contact local safeguarding team
   - Children: Local Authority Children's Services or Police
   - Adults: Local Authority Safeguarding Adults Team
4. **Don't delay** - Act on concerns promptly
5. **Don't investigate** - Leave to safeguarding authorities

### Practice Requirements

- Designated **safeguarding lead**
- Safeguarding policy and procedures
- Staff training (every 3 years minimum)
- Clear recording and referral pathways",
            FollowUpQuestions = new()
            {
                "What constitutes dental neglect in children?",
                "How do I make a safeguarding referral?",
                "Do you need a safeguarding policy template?",
                "Should I explain information sharing guidelines?"
            },
            Documents = new()
            {
                "Care Act 2014 - Safeguarding Guidance",
                "Children Act 2004 and 2018",
                "RCPCH Guidance on Child Protection and Dentistry",
                "GDC Standards - Safeguarding Responsibilities"
            }
        },
        new ComplianceTopic
        {
            Name = "Waste Management",
            Content = @"# Clinical Waste Management Regulations

Dental practices must properly segregate, store, and dispose of waste under **Environmental Protection Act 1990** and Hazardous Waste Regulations.

## Waste Streams

### Clinical Waste (Orange Lid)
- Contaminated PPE
- Extracted teeth (non-amalgam)
- Swabs and cotton rolls
- Used cartridges
- Infectious or potentially infectious waste

### Sharps (Yellow Lid)
- Needles and syringes
- Scalpel blades
- Broken glass
- Any sharp contaminated items
- **Fill to no more than 2/3 full**

### Amalgam Waste (White Container)
- Extracted teeth with amalgam
- Amalgam waste from surgery
- Amalgam capsules
- Requires specialist disposal

### Hazardous Chemicals
- Fixer and developer
- Disinfectants
- Certain medicinal products

## Storage Requirements

- Secure storage area
- Not accessible to public
- Protected from weather
- Segregated by waste type
- Regular collection (typically weekly)
- Consignment notes retained for 3 years

### Duty of Care

Practices must:
- Use **registered waste carriers**
- Complete waste transfer notes
- Verify waste reaches authorized facility
- Maintain waste documentation",
            FollowUpQuestions = new()
            {
                "How do I choose a waste contractor?",
                "What documentation must I keep for waste?",
                "Do you need guidance on amalgam separator installation?",
                "Should I explain WEEE regulations for equipment disposal?"
            },
            Documents = new()
            {
                "Environmental Protection Act 1990",
                "Hazardous Waste Regulations 2005",
                "HTM 07-01 Safe Management of Healthcare Waste",
                "BDA Waste Management Guidance"
            }
        },
        new ComplianceTopic
        {
            Name = "Professional Indemnity",
            Content = @"# Professional Indemnity and Insurance Requirements

All dental professionals must have **adequate and appropriate indemnity** as required by the GDC.

## Legal Requirement

Under the Dentists Act 1984 and GDC regulations:
- Indemnity must be in place **before treating patients**
- Must cover all aspects of your practice
- Includes cosmetic and private work
- Must provide **run-off cover** for claims after you stop practising

## Types of Indemnity

### Discretionary Indemnity (DDOs)
- Medical Defence Union (MDU)
- Medical Protection Society (MPS)
- Dental Defence Union (DDU)
- Provide defence and discretionary indemnity
- Include 24/7 medico-legal advice

### Commercial Insurance
- Fixed-policy insurance products
- Defined terms and cover limits
- Generally less expensive
- May have exclusions

## What Must Be Covered

- **Clinical negligence** - Patient harm claims
- **Legal costs** - Defence and representation
- **Professional disciplinary** - GDC hearings
- **Public liability** - Visitor injuries
- **Employer's liability** - Staff injuries (if employer)

### Additional Considerations

For practice owners, also consider:
- **Buildings and contents insurance**
- **Business interruption insurance**
- **Cyber liability insurance** (data breaches)
- **Equipment breakdown cover**",
            FollowUpQuestions = new()
            {
                "What's the difference between DDO and insurance?",
                "How much indemnity cover do I need?",
                "Do locums need separate indemnity?",
                "Should I explain vicarious liability for associates?"
            },
            Documents = new()
            {
                "GDC Standards for the Dental Team - Indemnity",
                "Dentists Act 1984",
                "MDU Guide to Dental Indemnity",
                "Dental Protection Indemnity Requirements"
            }
        },
        new ComplianceTopic
        {
            Name = "Complaints Handling",
            Content = @"# NHS and Private Complaints Procedures

All dental practices must have **effective complaints handling procedures** meeting regulatory requirements.

## Legal Requirements

### NHS Practices
Follow **Local Authority Social Services and NHS Complaints (England) Regulations 2009**:
- Acknowledge within **3 working days**
- Investigate and respond within **reasonable timescale**
- Offer meeting if complainant wishes
- Explain how to escalate to NHS England

### Private Practices
Must comply with:
- GDC Standards (6-month response timeframe)
- Consumer Rights Act 2015
- Alternative Dispute Resolution (ADR) regulations

## Complaints Procedure

### Stage 1: Local Resolution

1. **Acknowledge** - Promptly and sympathetically
2. **Investigate** - Gather facts objectively
3. **Respond** - In writing with findings
4. **Apologise** - If appropriate (doesn't admit liability)
5. **Remedy** - Offer resolution

### Stage 2: External Review

If unresolved, complainant can escalate to:
- **NHS**: NHS England and Parliamentary and Health Service Ombudsman
- **Private**: Dental Complaints Service (DCS) or General Dental Council

## Key Points

- Display complaints policy prominently
- Train all staff in complaints handling
- Maintain complaints log
- Learn from complaints (governance)
- Be open and honest with patients
- Involve indemnity provider if clinical negligence alleged",
            FollowUpQuestions = new()
            {
                "How should I respond to a complaint about treatment?",
                "What should be in a complaints policy?",
                "Do you need a complaints log template?",
                "Should I explain when to involve my indemnity provider?"
            },
            Documents = new()
            {
                "NHS Complaints Regulations 2009",
                "GDC Standards for the Dental Team",
                "Dental Complaints Service (DCS) Guidance",
                "Parliamentary and Health Service Ombudsman Principles"
            }
        }
    };

    /// <summary>
    /// Generates a complete chat response with dental compliance content.
    /// </summary>
    public ChatResponse GenerateResponse(string message, string tenantId)
    {
        // Select a random topic
        var topic = _topics[_random.Next(_topics.Count)];

        // Generate response
        var response = topic.Content;

        // Generate follow-up questions (2-4 random ones from the topic)
        var followUpQuestions = GenerateFollowUpQuestions(topic);

        // Generate footnotes (1-5 documents from the topic)
        var footnotes = GenerateFootnotes(topic);

        return new ChatResponse
        {
            Response = response,
            FollowUpQuestions = followUpQuestions,
            Footnotes = footnotes
        };
    }

    private List<string> GenerateFollowUpQuestions(ComplianceTopic topic)
    {
        var count = _random.Next(2, 5); // 2-4 questions
        var selectedQuestions = topic.FollowUpQuestions
            .OrderBy(_ => _random.Next())
            .Take(count)
            .ToList();

        return selectedQuestions;
    }

    private List<Footnote> GenerateFootnotes(ComplianceTopic topic)
    {
        var count = _random.Next(1, Math.Min(6, topic.Documents.Count + 1)); // 1-5 documents
        var selectedDocuments = topic.Documents
            .OrderBy(_ => _random.Next())
            .Take(count)
            .Select(doc => new Footnote
            {
                DocumentName = doc,
                DocumentId = Guid.NewGuid()
            })
            .ToList();

        return selectedDocuments;
    }

    /// <summary>
    /// Async implementation of response generation.
    /// For this mock implementation, we simply wrap the synchronous method.
    /// Azure-powered implementation will use this for actual async operations (API calls).
    /// </summary>
    public Task<ChatResponse> GenerateResponseAsync(string message, string tenantId)
    {
        // For mock implementation, just wrap the synchronous method
        // Future AzureResponseGenerator will make actual async calls to Azure services
        var response = GenerateResponse(message, tenantId);
        return Task.FromResult(response);
    }

    private class ComplianceTopic
    {
        public required string Name { get; init; }
        public required string Content { get; init; }
        public required List<string> FollowUpQuestions { get; init; }
        public required List<string> Documents { get; init; }
    }
}
