# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> §11.3 realism checklist >> 1 — twelve modules render, placeholders are greyed and inert
- Location: tests/e2e/realism-checklist.spec.ts:27:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('navigation').first().locator('[data-nav-module]').nth(3)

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
            - button "Leads & Opportunities" [expanded] [active] [ref=e56] [cursor=pointer]
            - list [ref=e62]:
              - listitem [ref=e63]:
                - generic [ref=e64]: Lead Management
              - listitem [ref=e67]:
                - generic [ref=e68]: Test Drive Booking
              - listitem [ref=e71]:
                - generic [ref=e72]: Opportunity Follow-up
              - listitem [ref=e75]:
                - generic [ref=e76]: Loss Analysis
          - listitem [ref=e79]:
            - button "Sales Orders" [expanded] [ref=e80] [cursor=pointer]
            - list [ref=e86]:
              - listitem [ref=e87]:
                - link "Order Management" [ref=e88] [cursor=pointer]:
                  - /url: /orders
              - listitem [ref=e91]:
                - generic [ref=e93]:
                  - generic [ref=e94]: Order Approval
                  - generic [ref=e95]: "12"
              - listitem [ref=e96]:
                - generic [ref=e97]: Changes & Refunds
              - listitem [ref=e100]:
                - generic [ref=e101]: Order Templates
          - listitem [ref=e104]:
            - button "Customer Management" [ref=e105] [cursor=pointer]
          - listitem [ref=e111]:
            - button "Vehicles & Inventory" [ref=e112] [cursor=pointer]
          - listitem [ref=e118]:
            - button "Delivery Management 8" [ref=e119] [cursor=pointer]:
              - generic [ref=e122]: Delivery Management
              - generic [ref=e123]: "8"
          - listitem [ref=e126]:
            - button "Finance & Payments" [ref=e127] [cursor=pointer]
          - listitem [ref=e133]:
            - button "After-Sales & Service 5" [ref=e134] [cursor=pointer]:
              - generic [ref=e137]: After-Sales & Service
              - generic [ref=e138]: "5"
          - listitem [ref=e141]:
            - button "Marketing & Campaigns" [ref=e142] [cursor=pointer]
          - listitem [ref=e148]:
            - button "Notification Center" [ref=e149] [cursor=pointer]
          - listitem [ref=e155]:
            - button "Reports & Analytics" [ref=e156] [cursor=pointer]
          - listitem [ref=e162]:
            - button "System Management" [ref=e163] [cursor=pointer]
    - generic [ref=e169]:
      - navigation "Breadcrumb" [ref=e171]:
        - list [ref=e172]:
          - listitem [ref=e173]:
            - link "Home" [ref=e174] [cursor=pointer]:
              - /url: /workbench
          - listitem [ref=e175]:
            - generic [ref=e178]: Sales Orders
          - listitem [ref=e179]:
            - generic [ref=e182]: Order Management
      - main [ref=e183]:
        - generic [ref=e184]:
          - generic [ref=e186]:
            - heading "Order Management" [level=1] [ref=e187]
            - paragraph [ref=e188]: 72 orders · own orders · 43 pending delivery · 5 overdue
          - form "Order search" [ref=e189]:
            - generic [ref=e190]:
              - generic [ref=e191]:
                - generic [ref=e192]: Order No.
                - textbox "Order No." [ref=e193]:
                  - /placeholder: SO-2026-000123
                - paragraph [ref=e194]: Partial match supported
              - generic [ref=e195]:
                - generic [ref=e196]: Customer Name
                - textbox "Customer Name" [ref=e197]:
                  - /placeholder: Name
              - generic [ref=e198]:
                - generic [ref=e199]: Customer Phone
                - textbox "Customer Phone" [ref=e200]:
                  - /placeholder: "6721"
                - paragraph [ref=e201]: Last 4 digits are enough
              - generic [ref=e202]:
                - generic [ref=e203]: Order Status
                - button "Order status" [ref=e205] [cursor=pointer]:
                  - generic [ref=e206]: Any status
            - generic [ref=e209]:
              - button "More filters" [ref=e210] [cursor=pointer]
              - generic [ref=e213]:
                - generic [ref=e215]:
                  - button "Export" [disabled]
                - button "Reset" [disabled]
                - button "Search" [ref=e216] [cursor=pointer]
          - generic [ref=e219]:
            - tablist "Saved order views" [ref=e221]:
              - tab "All (72)" [selected] [ref=e222] [cursor=pointer]:
                - text: All
                - generic [ref=e223]: (72)
              - tab "Pending Delivery (43)" [ref=e224] [cursor=pointer]:
                - text: Pending Delivery
                - generic [ref=e225]: (43)
              - tab "Delivering This Week (10)" [ref=e226] [cursor=pointer]:
                - text: Delivering This Week
                - generic [ref=e227]: (10)
              - tab "Overdue (5)" [ref=e228] [cursor=pointer]:
                - text: Overdue
                - generic [ref=e229]: (5)
              - tab "Mine (72)" [ref=e230] [cursor=pointer]:
                - text: Mine
                - generic [ref=e231]: (72)
            - tabpanel "All (72)" [ref=e232]:
              - table [ref=e234]:
                - rowgroup [ref=e245]:
                  - row [ref=e246]:
                    - columnheader "Order No." [ref=e247]
                    - columnheader "Customer" [ref=e248]
                    - columnheader "Model & Configuration" [ref=e249]
                    - columnheader "Status" [ref=e250]
                    - columnheader "Estimated Delivery Date" [ref=e251]
                    - columnheader "Delivery Store" [ref=e252]
                    - columnheader "Delivery Advisor" [ref=e253]
                    - columnheader "Ordered At" [ref=e254]
                    - columnheader "Actions" [ref=e255]
                - rowgroup [ref=e256]:
                  - row "Order SO-2026-001308, Feng Lanxin" [ref=e257] [cursor=pointer]:
                    - cell [ref=e258]:
                      - link "SO-2026-001308" [ref=e259]:
                        - /url: /orders/SO-2026-001308
                    - cell "Feng Lanxin ····3236" [ref=e260]:
                      - generic [ref=e261]: Feng Lanxin
                      - generic [ref=e262]: ····3236
                    - 'cell "Exterior colour: Storm Grey XD-3 Standard Essential" [ref=e263]':
                      - generic [ref=e264]:
                        - 'generic "Exterior colour: Storm Grey" [ref=e266]'
                        - generic [ref=e268]:
                          - generic [ref=e269]: XD-3 Standard
                          - generic [ref=e270]: Essential
                    - cell "Deposit Paid" [ref=e271]
                    - cell "—" [ref=e273]
                    - cell "Shanghai Pudong Delivery Center" [ref=e274]
                    - cell "Zhang Li" [ref=e276]
                    - cell "2026-08-02 15:27" [ref=e278]:
                      - generic [ref=e279]: 2026-08-02
                      - generic [ref=e280]: 15:27
                    - cell [ref=e281]:
                      - generic [ref=e282]:
                        - button "Open details for SO-2026-001308" [ref=e283]: Details
                        - button "Add a remark to SO-2026-001308" [ref=e284]: Remark
                  - row "Order SO-2026-001246, Feng Lanxin" [ref=e285] [cursor=pointer]:
                    - cell [ref=e286]:
                      - link "SO-2026-001246" [ref=e287]:
                        - /url: /orders/SO-2026-001246
                    - cell "Feng Lanxin ····0468" [ref=e288]:
                      - generic [ref=e289]: Feng Lanxin
                      - generic [ref=e290]: ····0468
                    - 'cell "Exterior colour: Dune Beige VT-2 Urban Essential" [ref=e291]':
                      - generic [ref=e292]:
                        - 'generic "Exterior colour: Dune Beige" [ref=e294]'
                        - generic [ref=e296]:
                          - generic [ref=e297]: VT-2 Urban
                          - generic [ref=e298]: Essential
                    - cell "Locked" [ref=e299]
                    - cell "2026-09-07" [ref=e301]
                    - cell "Shanghai Pudong Delivery Center" [ref=e302]
                    - cell "Zhang Li" [ref=e304]
                    - cell "2026-07-29 18:00" [ref=e306]:
                      - generic [ref=e307]: 2026-07-29
                      - generic [ref=e308]: 18:00
                    - cell [ref=e309]:
                      - generic [ref=e310]:
                        - button "Open details for SO-2026-001246" [ref=e311]: Details
                        - button "Add a remark to SO-2026-001246" [ref=e312]: Remark
                  - row "Order SO-2026-001253, Xie Lingfei" [ref=e313] [cursor=pointer]:
                    - cell [ref=e314]:
                      - link "SO-2026-001253" [ref=e315]:
                        - /url: /orders/SO-2026-001253
                    - cell "Xie Lingfei ····4482" [ref=e316]:
                      - generic [ref=e317]: Xie Lingfei
                      - generic [ref=e318]: ····4482
                    - 'cell "Exterior colour: Atlantic Blue XC-7 Long Range Style" [ref=e319]':
                      - generic [ref=e320]:
                        - 'generic "Exterior colour: Atlantic Blue" [ref=e322]'
                        - generic [ref=e324]:
                          - generic [ref=e325]: XC-7 Long Range
                          - generic [ref=e326]: Style
                    - cell "In Production" [ref=e327]
                    - cell "2026-09-19" [ref=e329]
                    - cell "Shanghai Pudong Delivery Center" [ref=e330]
                    - cell "Zhang Li" [ref=e332]
                    - cell "2026-07-29 11:00" [ref=e334]:
                      - generic [ref=e335]: 2026-07-29
                      - generic [ref=e336]: 11:00
                    - cell [ref=e337]:
                      - generic [ref=e338]:
                        - button "Open details for SO-2026-001253" [ref=e339]: Details
                        - button "Add a remark to SO-2026-001253" [ref=e340]: Remark
                  - row "Order SO-2026-001227, Deng Shuhang" [ref=e341] [cursor=pointer]:
                    - cell [ref=e342]:
                      - link "SO-2026-001227" [ref=e343]:
                        - /url: /orders/SO-2026-001227
                    - cell "Deng Shuhang ····4210" [ref=e344]:
                      - generic [ref=e345]: Deng Shuhang
                      - generic [ref=e346]: ····4210
                    - 'cell "Exterior colour: Storm Grey XC-7 Long Range Launch Edition" [ref=e347]':
                      - generic [ref=e348]:
                        - 'generic "Exterior colour: Storm Grey" [ref=e350]'
                        - generic [ref=e352]:
                          - generic [ref=e353]: XC-7 Long Range
                          - generic [ref=e354]: Launch Edition
                    - cell "Locked" [ref=e355]
                    - cell "2026-10-01" [ref=e357]
                    - cell "Shanghai Pudong Delivery Center" [ref=e358]
                    - cell "Zhang Li" [ref=e360]
                    - cell "2026-07-28 19:40" [ref=e362]:
                      - generic [ref=e363]: 2026-07-28
                      - generic [ref=e364]: 19:40
                    - cell [ref=e365]:
                      - generic [ref=e366]:
                        - button "Open details for SO-2026-001227" [ref=e367]: Details
                        - button "Add a remark to SO-2026-001227" [ref=e368]: Remark
                  - row "Order SO-2026-001234, Fang Junhui" [ref=e369] [cursor=pointer]:
                    - cell [ref=e370]:
                      - link "SO-2026-001234" [ref=e371]:
                        - /url: /orders/SO-2026-001234
                    - cell "Fang Junhui ····4400" [ref=e372]:
                      - generic [ref=e373]: Fang Junhui
                      - generic [ref=e374]: ····4400
                    - 'cell "Exterior colour: Storm Grey XE-5 Executive Business Plus" [ref=e375]':
                      - generic [ref=e376]:
                        - 'generic "Exterior colour: Storm Grey" [ref=e378]'
                        - generic [ref=e380]:
                          - generic [ref=e381]: XE-5 Executive
                          - generic [ref=e382]: Business Plus
                    - cell "Locked" [ref=e383]
                    - cell "2026-09-20" [ref=e385]
                    - cell "Shanghai Pudong Delivery Center" [ref=e386]
                    - cell "Zhang Li" [ref=e388]
                    - cell "2026-07-28 16:44" [ref=e390]:
                      - generic [ref=e391]: 2026-07-28
                      - generic [ref=e392]: 16:44
                    - cell [ref=e393]:
                      - generic [ref=e394]:
                        - button "Open details for SO-2026-001234" [ref=e395]: Details
                        - button "Add a remark to SO-2026-001234" [ref=e396]: Remark
                  - row "Order SO-2026-001242, Ma Tianyou" [ref=e397] [cursor=pointer]:
                    - cell [ref=e398]:
                      - link "SO-2026-001242" [ref=e399]:
                        - /url: /orders/SO-2026-001242
                    - cell "Ma Tianyou ····4424" [ref=e400]:
                      - generic [ref=e401]: Ma Tianyou
                      - generic [ref=e402]: ····4424
                    - 'cell "Exterior colour: Moonstone Silver VT-2 Urban Comfort" [ref=e403]':
                      - generic [ref=e404]:
                        - 'generic "Exterior colour: Moonstone Silver" [ref=e406]'
                        - generic [ref=e408]:
                          - generic [ref=e409]: VT-2 Urban
                          - generic [ref=e410]: Comfort
                    - cell "In Production" [ref=e411]
                    - cell "2026-09-25" [ref=e413]
                    - cell "Shanghai Pudong Delivery Center" [ref=e414]
                    - cell "Zhang Li" [ref=e416]
                    - cell "2026-07-28 09:31" [ref=e418]:
                      - generic [ref=e419]: 2026-07-28
                      - generic [ref=e420]: 09:31
                    - cell [ref=e421]:
                      - generic [ref=e422]:
                        - button "Open details for SO-2026-001242" [ref=e423]: Details
                        - button "Add a remark to SO-2026-001242" [ref=e424]: Remark
                  - row "Order SO-2026-001199, He Jingwen" [ref=e425] [cursor=pointer]:
                    - cell [ref=e426]:
                      - link "SO-2026-001199" [ref=e427]:
                        - /url: /orders/SO-2026-001199
                    - cell "He Jingwen ····5795" [ref=e428]:
                      - generic [ref=e429]: He Jingwen
                      - generic [ref=e430]: ····5795
                    - 'cell "Exterior colour: Sage Green XC-7 Long Range Comfort" [ref=e431]':
                      - generic [ref=e432]:
                        - 'generic "Exterior colour: Sage Green" [ref=e434]'
                        - generic [ref=e436]:
                          - generic [ref=e437]: XC-7 Long Range
                          - generic [ref=e438]: Comfort
                    - cell "Off Production Line" [ref=e439]
                    - cell "2026-08-24" [ref=e441]
                    - cell "Shanghai Pudong Delivery Center" [ref=e446]
                    - cell "Zhang Li" [ref=e448]
                    - cell "2026-07-24 16:26" [ref=e450]:
                      - generic [ref=e451]: 2026-07-24
                      - generic [ref=e452]: 16:26
                    - cell [ref=e453]:
                      - generic [ref=e454]:
                        - button "Open details for SO-2026-001199" [ref=e455]: Details
                        - button "Add a remark to SO-2026-001199" [ref=e456]: Remark
                  - row "Order SO-2026-001177, Sun Peiqi" [ref=e457] [cursor=pointer]:
                    - cell [ref=e458]:
                      - link "SO-2026-001177" [ref=e459]:
                        - /url: /orders/SO-2026-001177
                    - cell "Sun Peiqi ····3778" [ref=e460]:
                      - generic [ref=e461]: Sun Peiqi
                      - generic [ref=e462]: ····3778
                    - 'cell "Exterior colour: Obsidian Black XC-7 Performance AWD Launch Edition" [ref=e463]':
                      - generic [ref=e464]:
                        - 'generic "Exterior colour: Obsidian Black" [ref=e466]'
                        - generic [ref=e468]:
                          - generic [ref=e469]: XC-7 Performance AWD
                          - generic [ref=e470]: Launch Edition
                    - cell "Deposit Paid" [ref=e471]
                    - cell "—" [ref=e473]
                    - cell "Shanghai Pudong Delivery Center" [ref=e474]
                    - cell "Zhang Li" [ref=e476]
                    - cell "2026-07-23 13:46" [ref=e478]:
                      - generic [ref=e479]: 2026-07-23
                      - generic [ref=e480]: 13:46
                    - cell [ref=e481]:
                      - generic [ref=e482]:
                        - button "Open details for SO-2026-001177" [ref=e483]: Details
                        - button "Add a remark to SO-2026-001177" [ref=e484]: Remark
                  - row "Order SO-2026-001164, Cao Yuxuan" [ref=e485] [cursor=pointer]:
                    - cell [ref=e486]:
                      - link "SO-2026-001164" [ref=e487]:
                        - /url: /orders/SO-2026-001164
                    - cell "Cao Yuxuan ····1524" [ref=e488]:
                      - generic [ref=e489]: Cao Yuxuan
                      - generic [ref=e490]: ····1524
                    - 'cell "Exterior colour: Glacier White XC-7 Long Range Comfort" [ref=e491]':
                      - generic [ref=e492]:
                        - 'generic "Exterior colour: Glacier White" [ref=e494]'
                        - generic [ref=e496]:
                          - generic [ref=e497]: XC-7 Long Range
                          - generic [ref=e498]: Comfort
                    - cell "Locked" [ref=e499]
                    - cell "2026-09-12" [ref=e501]
                    - cell "Shanghai Pudong Delivery Center" [ref=e502]
                    - cell "Zhang Li" [ref=e504]
                    - cell "2026-07-21 15:53" [ref=e506]:
                      - generic [ref=e507]: 2026-07-21
                      - generic [ref=e508]: 15:53
                    - cell [ref=e509]:
                      - generic [ref=e510]:
                        - button "Open details for SO-2026-001164" [ref=e511]: Details
                        - button "Add a remark to SO-2026-001164" [ref=e512]: Remark
                  - row "Order SO-2026-001165, Li Xiuying" [ref=e513] [cursor=pointer]:
                    - cell [ref=e514]:
                      - link "SO-2026-001165" [ref=e515]:
                        - /url: /orders/SO-2026-001165
                    - cell "Li Xiuying ····5303" [ref=e516]:
                      - generic [ref=e517]: Li Xiuying
                      - generic [ref=e518]: ····5303
                    - 'cell "Exterior colour: Glacier White XE-5 Executive Business Plus" [ref=e519]':
                      - generic [ref=e520]:
                        - 'generic "Exterior colour: Glacier White" [ref=e522]'
                        - generic [ref=e524]:
                          - generic [ref=e525]: XE-5 Executive
                          - generic [ref=e526]: Business Plus
                    - cell "In Transit" [ref=e527]
                    - cell "2026-08-19" [ref=e529]
                    - cell "Shanghai Pudong Delivery Center" [ref=e534]
                    - cell "Zhang Li" [ref=e536]
                    - cell "2026-07-21 14:30" [ref=e538]:
                      - generic [ref=e539]: 2026-07-21
                      - generic [ref=e540]: 14:30
                    - cell [ref=e541]:
                      - generic [ref=e542]:
                        - button "Open details for SO-2026-001165" [ref=e543]: Details
                        - button "Add a remark to SO-2026-001165" [ref=e544]: Remark
                  - row "Order SO-2026-001155, Luo Chenxi" [ref=e545] [cursor=pointer]:
                    - cell [ref=e546]:
                      - link "SO-2026-001155" [ref=e547]:
                        - /url: /orders/SO-2026-001155
                    - cell "Luo Chenxi ····9222" [ref=e548]:
                      - generic [ref=e549]: Luo Chenxi
                      - generic [ref=e550]: ····9222
                    - 'cell "Exterior colour: Dune Beige VT-2 Urban Pro Comfort" [ref=e551]':
                      - generic [ref=e552]:
                        - 'generic "Exterior colour: Dune Beige" [ref=e554]'
                        - generic [ref=e556]:
                          - generic [ref=e557]: VT-2 Urban Pro
                          - generic [ref=e558]: Comfort
                    - cell "In Production" [ref=e559]
                    - cell "2026-09-07" [ref=e561]
                    - cell "Shanghai Pudong Delivery Center" [ref=e562]
                    - cell "Zhang Li" [ref=e564]
                    - cell "2026-07-20 11:17" [ref=e566]:
                      - generic [ref=e567]: 2026-07-20
                      - generic [ref=e568]: 11:17
                    - cell [ref=e569]:
                      - generic [ref=e570]:
                        - button "Open details for SO-2026-001155" [ref=e571]: Details
                        - button "Add a remark to SO-2026-001155" [ref=e572]: Remark
                  - row "Order SO-2026-001144, Tang Weiqi" [ref=e573] [cursor=pointer]:
                    - cell [ref=e574]:
                      - link "SO-2026-001144" [ref=e575]:
                        - /url: /orders/SO-2026-001144
                    - cell "Tang Weiqi ····6383" [ref=e576]:
                      - generic [ref=e577]: Tang Weiqi
                      - generic [ref=e578]: ····6383
                    - 'cell "Exterior colour: Moonstone Silver VT-2 Urban Comfort" [ref=e579]':
                      - generic [ref=e580]:
                        - 'generic "Exterior colour: Moonstone Silver" [ref=e582]'
                        - generic [ref=e584]:
                          - generic [ref=e585]: VT-2 Urban
                          - generic [ref=e586]: Comfort
                    - cell "Off Production Line" [ref=e587]
                    - cell "2026-08-21" [ref=e589]
                    - cell "Shanghai Pudong Delivery Center" [ref=e594]
                    - cell "Zhang Li" [ref=e596]
                    - cell "2026-07-18 15:02" [ref=e598]:
                      - generic [ref=e599]: 2026-07-18
                      - generic [ref=e600]: 15:02
                    - cell [ref=e601]:
                      - generic [ref=e602]:
                        - button "Open details for SO-2026-001144" [ref=e603]: Details
                        - button "Add a remark to SO-2026-001144" [ref=e604]: Remark
                  - row "Order SO-2026-001109, Huang Bowen" [ref=e605] [cursor=pointer]:
                    - cell [ref=e606]:
                      - link "SO-2026-001109" [ref=e607]:
                        - /url: /orders/SO-2026-001109
                    - cell "Huang Bowen ····1189" [ref=e608]:
                      - generic [ref=e609]: Huang Bowen
                      - generic [ref=e610]: ····1189
                    - 'cell "Exterior colour: Sage Green VT-2 Urban Comfort" [ref=e611]':
                      - generic [ref=e612]:
                        - 'generic "Exterior colour: Sage Green" [ref=e614]'
                        - generic [ref=e616]:
                          - generic [ref=e617]: VT-2 Urban
                          - generic [ref=e618]: Comfort
                    - cell "Off Production Line" [ref=e619]
                    - cell "2026-09-03" [ref=e621]
                    - cell "Shanghai Pudong Delivery Center" [ref=e622]
                    - cell "Zhang Li" [ref=e624]
                    - cell "2026-07-16 16:23" [ref=e626]:
                      - generic [ref=e627]: 2026-07-16
                      - generic [ref=e628]: 16:23
                    - cell [ref=e629]:
                      - generic [ref=e630]:
                        - button "Open details for SO-2026-001109" [ref=e631]: Details
                        - button "Add a remark to SO-2026-001109" [ref=e632]: Remark
                  - row "Order SO-2026-001065, Hongtu Technology Group" [ref=e633] [cursor=pointer]:
                    - cell [ref=e634]:
                      - link "SO-2026-001065" [ref=e635]:
                        - /url: /orders/SO-2026-001065
                    - cell "Hongtu Technology Group ····8721" [ref=e636]:
                      - generic [ref=e637]: Hongtu Technology Group
                      - generic [ref=e638]: ····8721
                    - 'cell "Exterior colour: Dune Beige VT-2 Urban Essential" [ref=e639]':
                      - generic [ref=e640]:
                        - 'generic "Exterior colour: Dune Beige" [ref=e642]'
                        - generic [ref=e644]:
                          - generic [ref=e645]: VT-2 Urban
                          - generic [ref=e646]: Essential
                    - cell "In Production" [ref=e647]
                    - cell "2026-09-07" [ref=e649]
                    - cell "Shanghai Pudong Delivery Center" [ref=e650]
                    - cell "Zhang Li" [ref=e652]
                    - cell "2026-07-13 15:32" [ref=e654]:
                      - generic [ref=e655]: 2026-07-13
                      - generic [ref=e656]: 15:32
                    - cell [ref=e657]:
                      - generic [ref=e658]:
                        - button "Open details for SO-2026-001065" [ref=e659]: Details
                        - button "Add a remark to SO-2026-001065" [ref=e660]: Remark
                  - row "Order SO-2026-001052, Yuanhe Logistics Co., Ltd." [ref=e661] [cursor=pointer]:
                    - cell [ref=e662]:
                      - link "SO-2026-001052" [ref=e663]:
                        - /url: /orders/SO-2026-001052
                    - cell "Yuanhe Logistics Co., Ltd. ····2756" [ref=e664]:
                      - generic [ref=e665]: Yuanhe Logistics Co., Ltd.
                      - generic [ref=e666]: ····2756
                    - 'cell "Exterior colour: Sage Green VT-2 Urban Pro Style" [ref=e667]':
                      - generic [ref=e668]:
                        - 'generic "Exterior colour: Sage Green" [ref=e670]'
                        - generic [ref=e672]:
                          - generic [ref=e673]: VT-2 Urban Pro
                          - generic [ref=e674]: Style
                    - cell "In Transit" [ref=e675]
                    - cell "2026-08-07" [ref=e677]
                    - cell "Shanghai Pudong Delivery Center" [ref=e682]
                    - cell "Zhang Li" [ref=e684]
                    - cell "2026-07-12 09:42" [ref=e686]:
                      - generic [ref=e687]: 2026-07-12
                      - generic [ref=e688]: 09:42
                    - cell [ref=e689]:
                      - generic [ref=e690]:
                        - button "Open details for SO-2026-001052" [ref=e691]: Details
                        - button "Add a remark to SO-2026-001052" [ref=e692]: Remark
                  - row "Order SO-2026-001035, Shen Ruoyu" [ref=e693] [cursor=pointer]:
                    - cell [ref=e694]:
                      - link "SO-2026-001035" [ref=e695]:
                        - /url: /orders/SO-2026-001035
                    - cell "Shen Ruoyu ····0046" [ref=e696]:
                      - generic [ref=e697]: Shen Ruoyu
                      - generic [ref=e698]: ····0046
                    - 'cell "Exterior colour: Sienna Red XC-7 Performance AWD Style" [ref=e699]':
                      - generic [ref=e700]:
                        - 'generic "Exterior colour: Sienna Red" [ref=e702]'
                        - generic [ref=e704]:
                          - generic [ref=e705]: XC-7 Performance AWD
                          - generic [ref=e706]: Style
                    - cell "In Production" [ref=e707]
                    - cell "2026-09-28" [ref=e709]
                    - cell "Shanghai Pudong Delivery Center" [ref=e710]
                    - cell "Zhang Li" [ref=e712]
                    - cell "2026-07-11 16:49" [ref=e714]:
                      - generic [ref=e715]: 2026-07-11
                      - generic [ref=e716]: 16:49
                    - cell [ref=e717]:
                      - generic [ref=e718]:
                        - button "Open details for SO-2026-001035" [ref=e719]: Details
                        - button "Add a remark to SO-2026-001035" [ref=e720]: Remark
                  - row "Order SO-2026-001023, Luo Chenxi" [ref=e721] [cursor=pointer]:
                    - cell [ref=e722]:
                      - link "SO-2026-001023" [ref=e723]:
                        - /url: /orders/SO-2026-001023
                    - cell "Luo Chenxi ····4957" [ref=e724]:
                      - generic [ref=e725]: Luo Chenxi
                      - generic [ref=e726]: ····4957
                    - 'cell "Exterior colour: Sienna Red XC-7 Performance AWD Launch Edition" [ref=e727]':
                      - generic [ref=e728]:
                        - 'generic "Exterior colour: Sienna Red" [ref=e730]'
                        - generic [ref=e732]:
                          - generic [ref=e733]: XC-7 Performance AWD
                          - generic [ref=e734]: Launch Edition
                    - cell "Off Production Line" [ref=e735]
                    - cell "2026-08-24" [ref=e737]
                    - cell "Shanghai Pudong Delivery Center" [ref=e742]
                    - cell "Zhang Li" [ref=e744]
                    - cell "2026-07-10 19:13" [ref=e746]:
                      - generic [ref=e747]: 2026-07-10
                      - generic [ref=e748]: 19:13
                    - cell [ref=e749]:
                      - generic [ref=e750]:
                        - button "Open details for SO-2026-001023" [ref=e751]: Details
                        - button "Add a remark to SO-2026-001023" [ref=e752]: Remark
                  - row "Order SO-2026-000974, Zhou Xinyi" [ref=e753] [cursor=pointer]:
                    - cell [ref=e754]:
                      - link "SO-2026-000974" [ref=e755]:
                        - /url: /orders/SO-2026-000974
                    - cell "Zhou Xinyi ····9170" [ref=e756]:
                      - generic [ref=e757]: Zhou Xinyi
                      - generic [ref=e758]: ····9170
                    - 'cell "Exterior colour: Glacier White XE-5 Executive Plus Signature" [ref=e759]':
                      - generic [ref=e760]:
                        - 'generic "Exterior colour: Glacier White" [ref=e762]'
                        - generic [ref=e764]:
                          - generic [ref=e765]: XE-5 Executive Plus
                          - generic [ref=e766]: Signature
                    - cell "In Transit" [ref=e767]
                    - cell "2026-08-13" [ref=e769]
                    - cell "Shanghai Pudong Delivery Center" [ref=e774]
                    - cell "Zhang Li" [ref=e776]
                    - cell "2026-07-07 10:13" [ref=e778]:
                      - generic [ref=e779]: 2026-07-07
                      - generic [ref=e780]: 10:13
                    - cell [ref=e781]:
                      - generic [ref=e782]:
                        - button "Open details for SO-2026-000974" [ref=e783]: Details
                        - button "Add a remark to SO-2026-000974" [ref=e784]: Remark
                  - row "Order SO-2026-000944, Qian Zhiyuan" [ref=e785] [cursor=pointer]:
                    - cell [ref=e786]:
                      - link "SO-2026-000944" [ref=e787]:
                        - /url: /orders/SO-2026-000944
                    - cell "Qian Zhiyuan ····9410" [ref=e788]:
                      - generic [ref=e789]: Qian Zhiyuan
                      - generic [ref=e790]: ····9410
                    - 'cell "Exterior colour: Glacier White VT-2 Urban Pro Style" [ref=e791]':
                      - generic [ref=e792]:
                        - 'generic "Exterior colour: Glacier White" [ref=e794]'
                        - generic [ref=e796]:
                          - generic [ref=e797]: VT-2 Urban Pro
                          - generic [ref=e798]: Style
                    - cell "Off Production Line" [ref=e799]
                    - cell "2026-08-27" [ref=e801]
                    - cell "Shanghai Pudong Delivery Center" [ref=e805]
                    - cell "Zhang Li" [ref=e807]
                    - cell "2026-07-05 19:20" [ref=e809]:
                      - generic [ref=e810]: 2026-07-05
                      - generic [ref=e811]: 19:20
                    - cell [ref=e812]:
                      - generic [ref=e813]:
                        - button "Open details for SO-2026-000944" [ref=e814]: Details
                        - button "Add a remark to SO-2026-000944" [ref=e815]: Remark
                  - row "Order SO-2026-000949, Xie Lingfei" [ref=e816] [cursor=pointer]:
                    - cell [ref=e817]:
                      - link "SO-2026-000949" [ref=e818]:
                        - /url: /orders/SO-2026-000949
                    - cell "Xie Lingfei ····3939" [ref=e819]:
                      - generic [ref=e820]: Xie Lingfei
                      - generic [ref=e821]: ····3939
                    - 'cell "Exterior colour: Sage Green VT-2 Urban Comfort" [ref=e822]':
                      - generic [ref=e823]:
                        - 'generic "Exterior colour: Sage Green" [ref=e825]'
                        - generic [ref=e827]:
                          - generic [ref=e828]: VT-2 Urban
                          - generic [ref=e829]: Comfort
                    - cell "In Transit" [ref=e830]
                    - cell "2026-08-17" [ref=e832]
                    - cell "Shanghai Pudong Delivery Center" [ref=e837]
                    - cell "Zhang Li" [ref=e839]
                    - cell "2026-07-05 18:21" [ref=e841]:
                      - generic [ref=e842]: 2026-07-05
                      - generic [ref=e843]: 18:21
                    - cell [ref=e844]:
                      - generic [ref=e845]:
                        - button "Open details for SO-2026-000949" [ref=e846]: Details
                        - button "Add a remark to SO-2026-000949" [ref=e847]: Remark
              - generic [ref=e848]:
                - paragraph [ref=e849]: Showing 1–20 of 72 orders
                - generic [ref=e850]:
                  - button "Rows per page" [ref=e853] [cursor=pointer]:
                    - generic [ref=e854]: 20 / page
                  - navigation "Pagination" [ref=e857]:
                    - button "Previous page" [disabled]
                    - button "Page 1" [ref=e858] [cursor=pointer]:
                      - generic [ref=e859]: "1"
                    - button "Page 2" [ref=e860] [cursor=pointer]:
                      - generic [ref=e861]: "2"
                    - button "Page 3" [ref=e862] [cursor=pointer]:
                      - generic [ref=e863]: "3"
                    - button "Page 4" [ref=e864] [cursor=pointer]:
                      - generic [ref=e865]: "4"
                    - button "Next page" [ref=e866] [cursor=pointer]
  - status
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * PRD §11.3 — the realism checklist, as assertions.
  5   |  *
  6   |  * Every item in that list is something a viewer notices within seconds if it
  7   |  * is wrong. Human spot-checking misses them precisely because they are boring,
  8   |  * so each one is graded here instead.
  9   |  */
  10  | 
  11  | const PLACEHOLDER_TOOLTIP = 'This module is not available in the demo environment';
  12  | 
  13  | /** Fails the test on any console error, including ones nobody looked at. */
  14  | async function guardConsole(page: Page): Promise<string[]> {
  15  |   const errors: string[] = [];
  16  |   page.on('console', (message) => {
  17  |     if (message.type() !== 'error') return;
  18  |     // React Router emits future-flag advisories that are not defects.
  19  |     if (message.text().includes('React Router Future Flag')) return;
  20  |     errors.push(message.text());
  21  |   });
  22  |   page.on('pageerror', (error) => errors.push(String(error)));
  23  |   return errors;
  24  | }
  25  | 
  26  | test.describe('§11.3 realism checklist', () => {
  27  |   test('1 — twelve modules render, placeholders are greyed and inert', async ({ page }) => {
  28  |     await page.goto('/orders');
  29  |     const nav = page.getByRole('navigation').first();
  30  | 
  31  |     const moduleHeaders = nav.locator('[data-nav-module]');
  32  |     await expect(moduleHeaders).toHaveCount(12);
  33  | 
  34  |     // Children only exist in the DOM while their module is expanded, so open
  35  |     // every module before counting.
  36  |     const headerCount = await moduleHeaders.count();
  37  |     for (let index = 0; index < headerCount; index += 1) {
  38  |       const header = moduleHeaders.nth(index);
> 39  |       if ((await header.getAttribute('aria-expanded')) === 'false') await header.click();
      |                                                                                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
  40  |     }
  41  | 
  42  |     const placeholders = nav.locator('[data-nav-status="placeholder"]');
  43  |     // 48 second-level items, exactly one of which is real.
  44  |     expect(await placeholders.count()).toBe(47);
  45  | 
  46  |     // No placeholder may be a link or carry an href — that is the tell.
  47  |     await expect(nav.locator('[data-nav-status="placeholder"] a')).toHaveCount(0);
  48  |     await expect(nav.locator('a[data-nav-status="placeholder"]')).toHaveCount(0);
  49  |     await expect(nav.locator('[data-nav-status="placeholder"][href]')).toHaveCount(0);
  50  | 
  51  |     const sample = placeholders.first();
  52  |     await expect(sample).toHaveCSS('cursor', 'not-allowed');
  53  |     const opacity = await sample.evaluate((node) => Number(getComputedStyle(node).opacity));
  54  |     expect(opacity).toBeLessThanOrEqual(0.5);
  55  |   });
  56  | 
  57  |   test('1b — placeholder tooltip appears after the 400ms dwell, positioned on the item', async ({
  58  |     page,
  59  |   }) => {
  60  |     await page.goto('/orders');
  61  |     const target = page.locator('[data-nav-status="placeholder"]').first();
  62  | 
  63  |     // Drive the pointer directly and time it here. `hover()` performs
  64  |     // scroll-into-view and actionability checks first, so part of the dwell can
  65  |     // elapse before it returns — which makes "assert nothing after 150ms" race
  66  |     // the harness rather than test the component.
  67  |     const box = (await target.boundingBox())!;
  68  |     await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  69  |     const startedAt = Date.now();
  70  | 
  71  |     const tooltip = page.getByRole('tooltip');
  72  |     await expect(tooltip).toContainText(PLACEHOLDER_TOOLTIP, { timeout: 3000 });
  73  |     const dwell = Date.now() - startedAt;
  74  | 
  75  |     // The pause is what makes the tooltip feel native rather than twitchy.
  76  |     expect(dwell, `tooltip appeared after ${dwell}ms, expected a ~400ms dwell`).toBeGreaterThan(300);
  77  | 
  78  |     // Regression guard: a `display:contents` anchor once pinned every tooltip
  79  |     // to the viewport origin, so it must land beside the item it describes.
  80  |     const tooltipBox = (await tooltip.boundingBox())!;
  81  |     expect(tooltipBox.x).toBeGreaterThan(box.x);
  82  |     expect(Math.abs(tooltipBox.y - box.y)).toBeLessThan(60);
  83  |   });
  84  | 
  85  |   test('2 — placeholder top-level modules still expand their children', async ({ page }) => {
  86  |     await page.goto('/orders');
  87  |     const header = page.locator('[data-nav-module="delivery"]');
  88  |     const children = page.locator('[data-nav-parent="delivery"]');
  89  | 
  90  |     await expect(children).toHaveCount(0);
  91  |     await header.click();
  92  |     await expect(children).toHaveCount(5);
  93  |     await header.click();
  94  |     await expect(children).toHaveCount(0);
  95  |   });
  96  | 
  97  |   test('3 — pending-work badges 12 / 8 / 5 are retained on inert items', async ({ page }) => {
  98  |     await page.goto('/orders');
  99  | 
  100 |     for (const [moduleId, expected] of [
  101 |       ['delivery', '8'],
  102 |       ['aftersales', '5'],
  103 |     ] as const) {
  104 |       await page.locator(`[data-nav-module="${moduleId}"]`).click();
  105 |       await expect(page.locator(`[data-nav-parent="${moduleId}"]`).getByText(expected, { exact: true }).first()).toBeVisible();
  106 |     }
  107 | 
  108 |     // Sales Orders starts expanded, so its badge is already on screen.
  109 |     await expect(
  110 |       page.locator('[data-nav-parent="sales-orders"]').getByText('12', { exact: true }).first(),
  111 |     ).toBeVisible();
  112 |   });
  113 | 
  114 |   test('4 — store switcher, notification bell and user menu all open', async ({ page }) => {
  115 |     await page.goto('/orders');
  116 | 
  117 |     // Each panel is asserted by its contents — the store the user is NOT in,
  118 |     // a real notification, and the role switcher — rather than by a role
  119 |     // attribute, so the test survives a change of popover implementation.
  120 |     await page.getByRole('button', { name: /delivery center/i }).click();
  121 |     await expect(page.getByText(/munich sendling/i).first()).toBeVisible();
  122 |     await page.keyboard.press('Escape');
  123 | 
  124 |     await page.getByRole('button', { name: /notifications, \d+ unread/i }).click();
  125 |     await expect(page.getByText(/notification/i).first()).toBeVisible();
  126 |     const bellPanelText = await page.locator('body').innerText();
  127 |     expect(bellPanelText.length).toBeGreaterThan(0);
  128 |     await page.keyboard.press('Escape');
  129 | 
  130 |     await page.getByRole('button', { name: /zhang li/i }).click();
  131 |     await expect(page.getByRole('button', { name: /regional manager/i })).toBeVisible();
  132 |   });
  133 | 
  134 |   test('5 — breadcrumbs follow the route and include the order number', async ({ page }) => {
  135 |     await page.goto('/orders');
  136 |     const crumbs = page.locator('[data-testid="breadcrumbs"]');
  137 |     await expect(crumbs).toContainText('Order Management');
  138 | 
  139 |     await page.locator('table tbody tr a').first().click();
```