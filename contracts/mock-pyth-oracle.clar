;; mock-pyth-oracle: a Pyth-like price-feed fixture for local Clarinet tests.
;; Stores one price record per 32-byte feed id; an unset feed reads back as none.
;; This is a controllable test mock, not a price source: it has no access control and
;; does not validate the values it is given.

(define-map feeds
  (buff 32)
  {
    price: uint,
    conf: uint,
    ema-price: uint,
    ema-conf: uint,
    expo: int,
    publish-time: uint,
    prev-publish-time: uint
  }
)

(define-public (set-price
    (price-identifier (buff 32))
    (data {
      price: uint,
      conf: uint,
      ema-price: uint,
      ema-conf: uint,
      expo: int,
      publish-time: uint,
      prev-publish-time: uint
    }))
  (begin
    (map-set feeds price-identifier data)
    (ok true)
  )
)

(define-public (remove-feed (price-identifier (buff 32)))
  (begin
    (map-delete feeds price-identifier)
    (ok true)
  )
)

(define-read-only (get-price (price-identifier (buff 32)))
  (match (map-get? feeds price-identifier)
    data (some (merge { price-identifier: price-identifier } data))
    none
  )
)
