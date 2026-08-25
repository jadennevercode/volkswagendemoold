# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> V1.1 delivery windows and notification records >> notification tab renders immutable per-channel content snapshots
- Location: tests/e2e/realism-checklist.spec.ts:257:3

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e5]:
        - button "Collapse sidebar" [ref=e6] [cursor=pointer]
        - link "VOMS — Vehicle Order Management" [ref=e9] [cursor=pointer]:
          - /url: /orders
          - generic [ref=e10]: VOMS
          - generic [ref=e12]: Vehicle Order Management
      - search [ref=e14]:
        - generic [ref=e15]: Search orders
        - generic [ref=e16]:
          - textbox "Search orders" [ref=e19]:
            - /placeholder: Search order no. / customer name / VIN
          - generic [ref=e20]: /
        - paragraph [ref=e21]: Global search is not connected in this demo environment. Use Order Management to query orders.
      - generic [ref=e22]:
        - button "Shanghai Pudong Delivery Center" [ref=e24] [cursor=pointer]
        - button "Notifications, 3 unread" [ref=e30] [cursor=pointer]:
          - generic [ref=e33]: "3"
        - generic "Help" [ref=e35]
        - button "Zhang Li Delivery Advisor" [ref=e40] [cursor=pointer]:
          - generic [ref=e41]: ZL
          - generic [ref=e42]:
            - generic [ref=e43]: Zhang Li
            - generic [ref=e44]: Delivery Advisor
    - complementary [ref=e47]:
      - navigation "Main navigation" [ref=e48]:
        - list [ref=e49]:
          - listitem [ref=e50]:
            - link "Workbench" [ref=e51] [cursor=pointer]:
              - /url: /workbench
          - listitem [ref=e55]:
            - button "Leads & Opportunities" [ref=e56] [cursor=pointer]
          - listitem [ref=e62]:
            - button "Sales Orders" [expanded] [ref=e63] [cursor=pointer]
            - list [ref=e69]:
              - listitem [ref=e70]:
                - link "Order Management" [ref=e71] [cursor=pointer]:
                  - /url: /orders
              - listitem [ref=e74]:
                - generic [ref=e76]:
                  - generic [ref=e77]: Order Approval
                  - generic [ref=e78]: "12"
              - listitem [ref=e79]:
                - generic [ref=e80]: Changes & Refunds
              - listitem [ref=e83]:
                - generic [ref=e84]: Order Templates
          - listitem [ref=e87]:
            - button "Customer Management" [ref=e88] [cursor=pointer]
          - listitem [ref=e94]:
            - button "Vehicles & Inventory" [ref=e95] [cursor=pointer]
          - listitem [ref=e101]:
            - button "Delivery Management 8" [ref=e102] [cursor=pointer]:
              - generic [ref=e105]: Delivery Management
              - generic [ref=e106]: "8"
          - listitem [ref=e109]:
            - button "Finance & Payments" [ref=e110] [cursor=pointer]
          - listitem [ref=e116]:
            - button "After-Sales & Service 5" [ref=e117] [cursor=pointer]:
              - generic [ref=e120]: After-Sales & Service
              - generic [ref=e121]: "5"
          - listitem [ref=e124]:
            - button "Marketing & Campaigns" [ref=e125] [cursor=pointer]
          - listitem [ref=e131]:
            - button "Notification Center" [ref=e132] [cursor=pointer]
          - listitem [ref=e138]:
            - button "Reports & Analytics" [ref=e139] [cursor=pointer]
          - listitem [ref=e145]:
            - button "System Management" [ref=e146] [cursor=pointer]
    - generic [ref=e152]:
      - navigation "Breadcrumb" [ref=e154]:
        - list [ref=e155]:
          - listitem [ref=e156]:
            - link "Home" [ref=e157] [cursor=pointer]:
              - /url: /workbench
          - listitem [ref=e158]:
            - generic [ref=e161]: Sales Orders
          - listitem [ref=e162]:
            - link "Order Management" [ref=e165] [cursor=pointer]:
              - /url: /orders
          - listitem [ref=e166]:
            - generic [ref=e169]: SO-2026-000850
      - main [ref=e170]:
        - generic [ref=e171]:
          - link "Back to Order Management" [ref=e172] [cursor=pointer]:
            - /url: /orders
          - generic [ref=e176]:
            - generic [ref=e177]:
              - generic [ref=e178]:
                - heading "SO-2026-000850" [level=1] [ref=e179]
                - generic [ref=e180]: Ready for Delivery
                - generic [ref=e181]: Manual override
              - generic [ref=e184]:
                - generic [ref=e185]:
                  - term [ref=e186]: Customer
                  - definition [ref=e187]: Zhao Mengqi
                - generic [ref=e188]:
                  - term [ref=e189]: Model
                  - definition [ref=e190]: VT-2 Urban · Comfort
                - generic [ref=e191]:
                  - term [ref=e192]: Delivery Advisor
                  - definition [ref=e193]: Zhang Li
                - generic [ref=e194]:
                  - term [ref=e195]: Ordered At
                  - definition [ref=e196]: 2026-06-27 16:54
            - generic [ref=e197]:
              - button "Change Delivery Window" [ref=e198] [cursor=pointer]
              - button "Add Remark" [ref=e201] [cursor=pointer]
              - generic [ref=e205]:
                - button "Print Order" [disabled]
          - generic [ref=e206]:
            - tablist "Order detail sections" [ref=e207]:
              - tab "Basic Information" [ref=e208] [cursor=pointer]
              - tab "Vehicle Configuration" [ref=e209] [cursor=pointer]
              - tab "Payment Information" [ref=e210] [cursor=pointer]
              - tab "Delivery Information" [ref=e211] [cursor=pointer]
              - tab "Notification Records" [active] [selected] [ref=e212] [cursor=pointer]
              - tab "Audit Trail" [ref=e213] [cursor=pointer]
            - tabpanel "Notification Records" [ref=e214]:
              - generic [ref=e215]:
                - generic [ref=e217]:
                  - heading "Notification Records" [level=3] [ref=e218]
                  - paragraph [ref=e219]: 1 channel record · retained for 3 years · never edited
                - list [ref=e221]:
                  - listitem [ref=e222]:
                    - generic [ref=e223]:
                      - paragraph [ref=e224]: EMAIL
                      - paragraph [ref=e225]: NOTIF-e2e-1
                    - generic [ref=e226]:
                      - paragraph [ref=e227]: 2026-08-25 18:00
                      - paragraph [ref=e228]: Retain until 2029-08-25
                    - paragraph [ref=e229]: Order delivery window changed from morning to afternoon.
  - status
```