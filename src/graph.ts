import  { State } from "./state";
import {END, interrupt, MemorySaver, START, StateGraph} from "@langchain/langgraph";
import { approval } from "../index";

async function draft(state: typeof State.State) {
    console.log("draft is ready");

    return {firstDraft : "this is our first draft" };
    // todo: llm call
}

async function send(state : typeof State.State) {
    // todo: send email through email apis
    if(state.approved) {
        console.log("SENDING EMAIL : ",state.firstDraft);
        return {
        messages:[
            {
                role:'assistant',
                content:`Email sent`
            }
        ]
    };
    }
    
    else {
    console.log("EMAIL NOT SENT TILL NOW, WAITING FOR APPROVAL");
    return {
        messages:[
            {
                role:'assistant',
                content:`you didn't approve this action`
            }
        ]
    };
    }
}


const graph= new StateGraph(State). 
addNode('draft',draft). 
addNode('send',send).
addNode('approval',approval).
addEdge(START,'draft'). 
addEdge('draft','approval').
addEdge('approval','send'). 
addEdge('send',END) ;

export const app= graph.compile({checkpointer: new MemorySaver});

