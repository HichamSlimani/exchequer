from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded

TIERS = ("GRANT", "PARTIAL", "DENY")


def test_petition_consensus_and_stats():
    factory = get_contract_factory("Exchequer")
    contract = factory.deploy(args=[])  # deployer becomes the treasurer

    # A strong, clearly meritorious plea aligned with the default criteria
    # ("fund the work that most strengthens an open commons"). This is the AI
    # CONSENSUS write: the leader rules a tier and weight, validators re-run and
    # must agree on the tier exactly and the weight within tolerance, then a
    # deterministic backstop settles the stored weight.
    rc = contract.petition(
        args=[
            "Open captioning toolkit for public lectures",
            (
                "We will build and freely release an open-source toolkit that "
                "auto-captions recorded public university lectures and donates "
                "the transcripts back to a shared public archive under a permissive "
                "license, making thousands of hours of education accessible to "
                "deaf and hard-of-hearing learners worldwide at no cost."
            ),
        ]
    ).transact()
    assert tx_execution_succeeded(rc)

    # The petition must be stored with a valid tier under consensus.
    listing = contract.get_petitions(args=[0]).call()
    assert len(listing) == 1
    record = listing[0]
    assert record["tier"] in TIERS
    assert record["id"] == "P1"
    assert 0 <= int(record["weight"]) <= 100
    # A clearly meritorious, on-mission plea should not be denied.
    assert record["tier"] in ("GRANT", "PARTIAL")
    assert int(record["weight"]) > 0

    # Stats must reflect the single settled petition.
    stats = contract.get_stats(args=[]).call()
    assert int(stats["petitions"]) == 1
    assert int(stats["pool"]) == 100000
    assert int(stats["season"]) == 1
    assert int(stats["totalWeight"]) == int(record["weight"])
    assert int(stats["funded"]) == (1 if int(record["weight"]) > 0 else 0)

    # The chronicle must carry the ruling, newest first.
    chronicle = contract.get_chronicle(args=[0]).call()
    assert len(chronicle) >= 1
    assert chronicle[0]["tier"] in TIERS
    assert chronicle[0]["id"] == "P1"


def test_advance_season_is_deterministic():
    factory = get_contract_factory("Exchequer")
    contract = factory.deploy(args=[])  # deployer is the treasurer/owner

    # The treasurer can always turn the season (deterministic, no LLM).
    rc = contract.advance_season(args=[]).transact()
    assert tx_execution_succeeded(rc)

    stats = contract.get_stats(args=[]).call()
    assert int(stats["season"]) == 2

    chronicle = contract.get_chronicle(args=[0]).call()
    assert len(chronicle) >= 1
    assert chronicle[0]["tier"] == "SEASON"
