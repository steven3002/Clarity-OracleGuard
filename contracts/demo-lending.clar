;; demo-lending: a minimal, illustrative borrow gate driven by an oracle price.
;; It is NOT a lending protocol. Its only purpose is to show how a contract blocks borrowing
;; when the oracle feed is missing or its price is stale, and allows it when the price is fresh.

(define-constant ERR-NO-FEED (err u100))
(define-constant ERR-STALE-PRICE (err u101))
(define-constant ERR-INVALID-PRICE (err u102))
(define-constant ERR-INSUFFICIENT-COLLATERAL (err u103))

(define-constant BTC-USD-FEED-ID 0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43)

;; Maximum age, in seconds, that a price may have before it is treated as stale.
(define-constant MAX-PRICE-AGE u3600)

;; Clarity cannot read the in-progress block's timestamp, so the freshest readable time is the
;; previous Stacks block's. Resolves to u0 before any prior block exists.
(define-read-only (get-current-time)
  (default-to u0 (get-stacks-block-info? time (- stacks-block-height u1)))
)

(define-read-only (is-price-fresh (publish-time uint))
  (<= (get-current-time) (+ publish-time MAX-PRICE-AGE))
)

(define-public (borrow (amount uint))
  (let ((feed (unwrap! (contract-call? .mock-pyth-oracle get-price BTC-USD-FEED-ID) ERR-NO-FEED)))
    (asserts! (is-price-fresh (get publish-time feed)) ERR-STALE-PRICE)
    (asserts! (> (get price feed) u0) ERR-INVALID-PRICE)
    (asserts! (<= amount (get price feed)) ERR-INSUFFICIENT-COLLATERAL)
    (ok amount)
  )
)
