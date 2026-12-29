import Vision
import CoreImage
import AppKit
let a=CommandLine.arguments
let h=VNImageRequestHandler(url:URL(fileURLWithPath:a[1]),options:[:])
let r=VNGenerateForegroundInstanceMaskRequest()
try h.perform([r])
let ctx=CIContext()
if let o=r.results?.first {
 print(a[1].suffix(12),"instances",o.allInstances.count)
 for i in o.allInstances {
  let m=try o.generateScaledMaskForImage(forInstances:IndexSet(integer:i),from:h)
  try ctx.writePNGRepresentation(of:CIImage(cvPixelBuffer:m),to:URL(fileURLWithPath:a[2]+"_\(i).png"),format:.L8,colorSpace:CGColorSpace(name:CGColorSpace.linearGray)!)
 }
} else {print("none")}
