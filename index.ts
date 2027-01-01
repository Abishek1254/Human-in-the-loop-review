import { app } from "./src/graph";
import { State } from "./src/state";
import {Command,interrupt} from "@langchain/langgraph";
import readline from "node:readline/promises";

type stateWithInterrupt= typeof State.State & {__interrupt__ : {id:string, value:string}[]} ;

export async function approval(state:typeof State.State) {
    const approved= interrupt("Do you approved this action ? ");
    console.log("APPROVED : ",approved);

    if(approved) {
        return {approved:true};
    }
    else{
        return {approved:false};
    }
}


async function main() {
    const rl= readline.createInterface({
        input:process.stdin,
        output:process.stdout
   });
    const config={configurable:{thread_id:'2'}};
    let interrupts=[];


   while(true) {
    const query=await rl.question("YOU : ");
    if(query==='bye')
    break;

      let input={
        messages:
        [
           {
            role:"human",
            content:query
           }
        ],
      }

    if(interrupts.length) {
        input= new Command({resume: query==='yes' ?true: false}) ;
    }
  
    const result= await app.invoke (input,config);
    interrupts=[];

    const res= (result as stateWithInterrupt).__interrupt__ ;
    if(res) {
        interrupts.push(res[0]);
        const op= res[0]?.value ;
        console.log("AI : ",op);
    }
    else {
         console.log("AI : ",result.messages.at(-1).content) ;
    }

   console.log("AI : ",result) ;
   }
   rl.close();
   
}

main();
