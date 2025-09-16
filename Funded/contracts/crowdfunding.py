from beaker import *
from pyteal import *

class CrowdfundingState:
    # Campaign creator
    creator = GlobalStateValue(
        stack_type=TealType.bytes,
        default=Bytes("")
    )
    
    # Campaign title
    title = GlobalStateValue(
        stack_type=TealType.bytes,
        default=Bytes("")
    )
    
    # Campaign description
    description = GlobalStateValue(
        stack_type=TealType.bytes,
        default=Bytes("")
    )
    
    # Funding goal in microAlgos
    goal = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0)
    )
    
    # Deadline as UNIX timestamp
    deadline = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0)
    )
    
    # Total amount raised in microAlgos
    total_raised = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0)
    )
    
    # Campaign status (0: active, 1: successful, 2: failed)
    status = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0)
    )


app = Application("Crowdfunding", state=CrowdfundingState())


@app.create
def create() -> Expr:
    return Seq(
        app.state.creator.set(Txn.sender()),
        Approve()
    )


@app.external
def initialize(title: abi.String, description: abi.String, goal: abi.Uint64, deadline: abi.Uint64) -> Expr:
    return Seq(
        Assert(Txn.sender() == app.state.creator.get()),
        Assert(app.state.status.get() == Int(0)),
        app.state.title.set(title.get()),
        app.state.description.set(description.get()),
        app.state.goal.set(goal.get()),
        app.state.deadline.set(deadline.get()),
        Approve()
    )


@app.external
def donate() -> Expr:
    return Seq(
        Assert(app.state.status.get() == Int(0)),
        Assert(Global.latest_timestamp() < app.state.deadline.get()),
        Assert(Txn.amount() > Int(0)),
        app.state.total_raised.set(app.state.total_raised.get() + Txn.amount()),
        Approve()
    )


@app.external
def claim_funds() -> Expr:
    return Seq(
        Assert(Txn.sender() == app.state.creator.get()),
        Assert(app.state.status.get() == Int(0)),
        Assert(app.state.total_raised.get() >= app.state.goal.get() or Global.latest_timestamp() >= app.state.deadline.get()),
        If(
            app.state.total_raised.get() >= app.state.goal.get(),
            Seq(
                app.state.status.set(Int(1)),  # Successful
                InnerTxnBuilder.Begin(),
                InnerTxnBuilder.SetFields({
                    TxnField.type_enum: TxnType.Payment,
                    TxnField.amount: Balance(Global.current_application_address()) - MinBalance(Global.current_application_address()),
                    TxnField.receiver: app.state.creator.get(),
                }),
                InnerTxnBuilder.Submit(),
            ),
            app.state.status.set(Int(2))  # Failed
        ),
        Approve()
    )


@app.external(read_only=True)
def get_campaign_info(*, output: abi.String) -> Expr:
    return output.set(Concat(
        Bytes("Creator: "), app.state.creator.get(), Bytes("\n"),
        Bytes("Title: "), app.state.title.get(), Bytes("\n"),
        Bytes("Description: "), app.state.description.get(), Bytes("\n"),
        Bytes("Goal: "), Itob(app.state.goal.get()), Bytes("\n"),
        Bytes("Deadline: "), Itob(app.state.deadline.get()), Bytes("\n"),
        Bytes("Total Raised: "), Itob(app.state.total_raised.get()), Bytes("\n"),
        Bytes("Status: "), Itob(app.state.status.get())
    ))