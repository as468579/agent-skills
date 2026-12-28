# Before / After / Keep Examples (Bilingual Engineering Chat)

Reference examples for `write-studio` `chat` mode (`rewrite-last`, `rewrite-text`, `answer-clean`, and `diagnose`).

---

## Example 1: Debug Root-Cause Reply (Buried Lead + Process Narration)

**Before (Slop)**
> 你觀察得非常敏銳！這是一個在分散式系統中相當常見且棘手的問題。我先檢視了 `worker.ts` 的程式碼，接著查看了 `queue.config.ts` 的設定，並對重試機制的流程進行了深入的分析。
>
> - **問題成因**：在任務超時的情況下，worker 會觸發重試機制。
> - **鎖定範圍**：目前的處理流程沒有針對寫入操作進行冪等性鍵值的檢查。
> - **影響環境**：目前我們只有在 staging 環境中重現過這個現象，production 環境尚未進行驗證。
>
> 總結來說，建議對寫入流程進行冪等性優化，並在部署前於正式環境充分測試。

**After (Unslopped)**
> **根因**：`worker.ts` 任務超時重試時沒有檢查 `idempotency key`（避免重複執行的唯一識別鍵），導致同筆資料重複寫入。
> - **範圍**：目前僅在 staging 重現，production 尚未驗證。
> - **建議修法**：在 `worker.ts` 寫入前以 `job_id` 做 `UPSERT` 或加 unique constraint 擋掉重複寫入。
>
> `Removed: opening praise, tool-reading narration, nominalization/calques, redundant closing summary, generic test reminder.`

---

## Example 2: Architecture Choice (Fence-Sitting + Equal-Weight Bullet Wall)

**Before (Slop)**
> 關於該選 Redis 還是 PostgreSQL 實作這個 job queue，這兩種方案各有其獨特的優勢與權衡：
> - **Redis 吞吐量**：延遲極低，適合高併發場景。
> - **Redis 持久化**：在節點故障時可能遺失尚未落盤的任務。
> - **PostgreSQL 一致性**：可與業務資料在同一個 transaction 內原子提交。
> - **PostgreSQL 擴展性**：超高 QPS 時 polling 會增加資料庫負載。
>
> 最終選擇取決於你的團隊熟悉度、系統規模與具體業務需求，建議綜合評估後再做決定。

**After (Unslopped)**
> **預設選 PostgreSQL（`SELECT ... FOR UPDATE SKIP LOCKED`）**：它能和業務資料在同一個 transaction 內 atomically 提交，省下雙寫不一致和額外維運一套 Redis 的成本。
> - **改選 Redis 的條件（Flip Condition）**：持續吞吐量超過 ~1,000 jobs/s、需要 <10ms 派發延遲，或允許節點故障時遺失尚未落盤的任務。
>
> `Removed: equal-weight pros/cons wall, non-committal "it depends" wrap-up.`

---

## Example 3: Tool / Command Status Report (Vague Deixis + Overclaiming)

**Before (Slop)**
> 我已經針對剛剛提到的檔案完成了修復工作，並執行了相關測試，測試都順利通過了！如果之後部署有異常的話，可以執行回滾指令恢復狀態。

**After (Unslopped)**
> 已修改 `src/auth/token.ts`（第 42–58 行），補上 refresh token 過期前的 clock-skew 容錯（30s）。
> - **驗證範圍**：僅跑過單元測試 `npm test -- token.test.ts`（passed）；整合測試與 staging 尚未執行。
> - **失敗處置**：若部署後出現 401 激增，才執行 `kubectl rollout undo deploy/auth-api`。
>
> `Removed: vague "剛剛提到的檔案", overstated "測試都通過" -> exact scope, concrete rollback trigger.`

---

## Example 4: KEEP Counterexample (Do NOT Over-Prune)

**Input (Already Clean & Load-Bearing)**
> 先跑 `git status` 確認工作區乾淨；只有確認沒有未追蹤檔案時，才執行 `git clean -fd`。這條指令在 Windows PowerShell 5.1 會直接刪除未追蹤檔案且無法從資源回收筒復原（已驗證）。

**Why to Return Unchanged (No-Op)**
- Every clause carries an invariant: execution order (`先跑` -> `只有確認...才執行`), exact commands (`git status`, `git clean -fd`), OS/shell scope (`Windows PowerShell 5.1`), irreversible blast radius (`無法復原`), and epistemic marker (`已驗證`).
- Stripping qualifiers into *"跑 `git status` 再跑 `git clean -fd`"* would corrupt the safety condition and risk data loss.
