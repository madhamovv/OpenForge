from __future__ import annotations

import pytest
from openforge_automation import WorkflowRunner, WorkflowStep
from openforge_simulation import SimulationClock
from openforge_vision import VisionResult


@pytest.mark.asyncio
async def test_workflow_passes_results_in_order() -> None:
    async def add_one(value: int) -> int:
        return value + 1

    steps = [WorkflowStep("first", add_one), WorkflowStep("second", add_one)]
    result = await WorkflowRunner().run(steps, 2)
    assert result == 4


def test_simulation_clock_advances_deterministically() -> None:
    clock = SimulationClock(start=1.5)
    assert clock.advance(0.5) == 2.0
    with pytest.raises(ValueError, match="positive"):
        clock.advance(0)


def test_vision_result_validates_confidence() -> None:
    assert VisionResult("object", 0.8).confidence == 0.8
    with pytest.raises(ValueError, match="between 0 and 1"):
        VisionResult("object", 1.1)
