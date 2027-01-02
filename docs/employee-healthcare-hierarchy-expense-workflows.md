# Employee Healthcare, Organization Visibility, and Expense Routing

## Healthcare & Benefits
Employees access their employer-published benefit information at /healthcare. Content includes plan type, insurer/provider, plan summary, coverage details, member-services contact, official insurer website, enrollment dates, and links to enrollment resources. Employers remain responsible for benefit accuracy, eligibility, plan administration and coverage decisions. Sensitive personal medical records and individual claims are not stored in this directory.

## Organization chart
Employees see their own reporting line, direct manager, department, and department HR contact at /organization-chart. The view is restricted to work contact details and organization-visible fields. Full organization-wide reporting detail remains management-controlled. Employee contact data respects profile privacy settings.

## Expense approval sequence
1. Employee creates an expense report and submits it.
2. A direct active manager relationship must exist before submission.
3. Only the employee's assigned direct manager with owner/admin/manager role can approve or deny.
4. Upon approval, the report is routed to the active HR representative assigned to that employee's department.
5. HR selects ACH, payroll, manual check, or another approved method and submits a reimbursement request.
6. The reimbursement is always for the original employee/report owner. The current implementation records the HR request as awaiting a provider; it does not send money.
7. Provider execution must verify the employee's approved payout destination, use idempotency, and update auditable payout status.

## Package catalog and public sales
The public pages are /product, /pricing, and /subscription. The pricing page reads only active, public subscription plans from the approved catalog. Plan prices and included seats are platform-controlled. Company subscriptions are managed at /organization-admin/subscription. A checkout provider, approved price book, tax handling, invoice and webhook processing must be configured before enabling purchases. The product video player is a placeholder until the approved product walkthrough is supplied.

## Release limitations
The public catalog fields and UI are groundwork. No package pricing or purchase is represented as live until the catalog is populated and a billing provider is integrated. Expense reimbursements are routed but not disbursed. The organization chart employee view intentionally does not disclose the full reporting tree to every employee.
