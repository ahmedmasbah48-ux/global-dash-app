import { FC, ChangeEvent, useEffect, useRef, useState, useMemo } from 'react'
import { useFormik } from 'formik'
import { useCategoriesContext } from '../../context/CategoriesContext'
import { CategorieProps, MarqueProps } from '../../helpers/Props'
import { FormLabel, apiUrl, processAndAppendImage } from '../../helpers/Helpers'
import { ProductSchema } from '../../helpers/validation/YupSchema'
import { initProduct } from '../../helpers/validation/FormikHelper'
import { encodeHtmlTags, slugGenerator, getFirstWord, removeHtmlTags, notify } from '@mbs-dev/react-helpers'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import CardHeader from '../../components/CardHeader'
import ReactEditor, { config } from '@mbs-dev/react-editor'

const AddProduct: FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const { categories } = useCategoriesContext()
  const { apiRequest } = useApiRequest()
  const [marques, setMarques] = useState<MarqueProps[]>([])
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [bestsellerState, setBestsellerState] = useState(0)
  const [latestState, setLatestState] = useState(0)
  const [subCategories, setSubCategories] = useState<CategorieProps[]>([])
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [description, setDescription] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [howToUse, setHowToUse] = useState('')
  const editorConfig = useMemo(() => config(false), [])


  const fetchMarqueData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/marques.json`,
        method: 'GET',
      })

      setMarques(response.data)
    } catch {
      notify.frCustomeErrorNotify()
    }
  }
  useEffect(() => {
    fetchMarqueData()
  }, [])


  const formik = useFormik({
    initialValues: initProduct,
    validationSchema: ProductSchema(categories, subCategories, marques),
    onSubmit: async (values) => {

      const formData = new FormData()
      setIsLoading(true)

      const meta = removeHtmlTags(description)
      const metaDescription = meta.substring(0, 256)
      const disponibilite = disponibiliteState === 1 ? 'enstock' : 'rupture'
      const bestseller = bestsellerState === 1 ? 'enable' : 'disable'
      const latest = latestState === 1 ? 'enable' : 'disable'

      // ------- Start check Product Slug
      const selectedMarque = marques.find((c) => c.id === Number(values.marque))
      const marqueTitle = getFirstWord(selectedMarque?.title as string)

      const selectedCategorie = categories.find((c) => c.id === Number(values.categorie))
      const categorieTitle = getFirstWord(selectedCategorie?.title as string)

      const slugWithTitle = `${slugGenerator(values.title)}`
      const slugWithRef = `${slugGenerator(values.title)}-${values.reference}`
      const slugWithMarque = `${slugGenerator(values.title)}-${slugGenerator(marqueTitle as string)}`
      const slugWithMarqueCategorie = `${slugGenerator(values.title)}-${slugGenerator(marqueTitle as string)}-${slugGenerator(categorieTitle as string)}`

      const checkBySlugResponse = await apiRequest({
        route: `${apiUrl}/check-product-by-slug/${slugWithTitle}`,
        method: 'GET',
      })

      if (checkBySlugResponse.status === 200) {
        if (checkBySlugResponse.data.message === 'Found') {
          const checkBySlugMarqueResponse = await apiRequest({
            route: `${apiUrl}/check-product-by-slug-marque/${slugWithMarque}/${selectedMarque?.id}`,
            method: 'GET',
          })

          if (checkBySlugMarqueResponse.status === 200) {
            if (checkBySlugMarqueResponse.data.message === 'Found') {
              const checkBySlugMarqueCatResponse = await apiRequest({
                route: `${apiUrl}/check-product-by-slug-marque-categorie/${slugWithMarqueCategorie}/${selectedMarque?.id}/${selectedCategorie?.id}`,
                method: 'GET',
              })

              if (checkBySlugMarqueCatResponse.status === 200) {
                if (checkBySlugMarqueCatResponse.data.message === 'Found') {
                  formData.append('slug', slugWithRef)

                } else {
                  formData.append('slug', slugWithMarqueCategorie)
                }

              } else {
                notify.frCustomeErrorNotify()
                setIsLoading(false)
                return
              }

            } else {
              formData.append('slug', slugWithMarque)
            }

          } else {
            notify.frCustomeErrorNotify()
            setIsLoading(false)
            return
          }

        } else {
          formData.append('slug', slugWithTitle)
        }
      } else {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
        return
      }
      // ------- End check Product Slug

      // ------- Start Images Proccesing
      setIsProcessing(true)
      setImageProcessingProgress(10)
      const imagefileFieldName = 'imageFile'
      await processAndAppendImage(values.image as unknown as File, formData, imagefileFieldName)
      setImageProcessingProgress(20)

      if (files.length > 0) {
        const totalTasks = files.length
        let completedTasks = 0

        const imagePromises = files.map(async (file) => {
          const fieldName = "productImages[]"
          await processAndAppendImage(file, formData, fieldName)
          completedTasks++

          const newProgressWidth = (completedTasks / totalTasks) * 90 + 10
          setImageProcessingProgress(newProgressWidth)
        })

        await Promise.all(imagePromises)
      } else {
        setImageProcessingProgress(100)
      }
      // ------- End Images Proccesing

      setIsProcessing(false)
      setImageProcessingProgress(0)

      formData.append('title', values.title)
      formData.append('packing', values.packing)
      formData.append('reference', values.reference)
      formData.append('barcode', values.barcode)
      formData.append('meta_description', metaDescription)
      formData.append('description', encodeHtmlTags(description))
      formData.append('ingredients', encodeHtmlTags(ingredients))
      formData.append('howToUse', encodeHtmlTags(howToUse))
      formData.append('disponibilite', disponibilite)
      formData.append('bestseller', String(bestseller))
      formData.append('latest', String(latest))
      formData.append('subcategorie', values.subcategorie)
      formData.append('sellingPrice', values.sellingPrice)
      formData.append('purchasePriceHT', values.purchasePriceHT)
      formData.append('purchasePriceTTC', values.purchasePriceTTC)
      formData.append('categorie', values.categorie)
      formData.append('marque', values.marque)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/products`,
          method: 'POST',
          data: formData
        })

        if (response.status === 201) {
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
          notify.postNotify('Produit')
          setIsLoading(false)
        }

      } catch {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='category' label='Ajouter Un Produit' />

      <div id='product' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Nom de produit</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Nom de produit'
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Reference</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Reference'
                  {...formik.getFieldProps('reference')}
                />
                {formik.touched.reference && formik.errors.reference && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.reference}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Code Barre</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Code Barre'
                  {...formik.getFieldProps('barcode')}
                />
                {formik.touched.barcode && formik.errors.barcode && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.barcode}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>

              <div className='col-lg-3 col-md-6 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Prix de vente</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Prix de vente'
                  {...formik.getFieldProps('sellingPrice')}
                />
                {formik.touched.sellingPrice && formik.errors.sellingPrice && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.sellingPrice}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-6 fv-row '>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Prix d'achat HT</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder={`Prix d'achat HT`}
                  {...formik.getFieldProps('purchasePriceHT')}
                />
                {formik.touched.purchasePriceHT && formik.errors.purchasePriceHT && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.purchasePriceHT}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-6 fv-row '>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Prix d'achat TTC</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder={`Prix d'achat TTC`}
                  {...formik.getFieldProps('purchasePriceTTC')}
                />
                {formik.touched.purchasePriceTTC && formik.errors.purchasePriceTTC && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.purchasePriceTTC}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Colisage</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Colisage'
                  {...formik.getFieldProps('packing')}
                />
                {formik.touched.packing && formik.errors.packing && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.packing}</div>
                  </div>
                )}
              </div>

            </div>

            <div className='row mb-6'>

              <div className='col-lg-3 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Marque</label>
                <select
                  className="form-select"
                  {...formik.getFieldProps('marque')}
                >
                  <option value="">Marque</option>
                  {marques.map((marque: any, index) => {
                    return (
                      <option key={index} value={marque.id}>
                        {marque.title}
                      </option>
                    )
                  })}
                </select>
                {formik.touched.marque && formik.errors.marque && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.marque}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Categorie</label>

                <select
                  name="categorie"
                  className="form-select"
                  onChange={(e) => {
                    formik.handleChange(e)
                    const selectedCategory = e.target.value
                    const filteredSubCategories = categories.find((category) => category.id === Number(selectedCategory))?.subCategory || []
                    setSubCategories(filteredSubCategories)
                  }}
                  value={formik.values.categorie}
                  onBlur={formik.handleBlur}
                >
                  <option value="" disabled>
                    Categorie
                  </option>
                  {categories.map((categorie) => (
                    <option key={categorie.id} value={categorie.id}>
                      {categorie.title}
                    </option>
                  ))}
                </select>
                {formik.touched.categorie && formik.errors.categorie && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.categorie}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Sous Categorie</label>

                <select
                  name="subcategorie"
                  className="form-select"
                  onChange={formik.handleChange}
                  value={formik.values.subcategorie}
                  onBlur={formik.handleBlur}
                >
                  <option value="">Sous Categorie</option>
                  {subCategories.map((subCategory) => (
                    <option key={subCategory.id} value={subCategory.id}>
                      {subCategory.title}
                    </option>
                  ))}
                </select>
                {formik.touched.subcategorie && formik.errors.subcategorie && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.subcategorie}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Miniature de produit</label>

                <input
                  type="file"
                  accept=".png, .jpg, .jpeg, .webp"
                  required
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {

                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('image', e.target.files[0])
                    }
                  }}
                />
                {formik.touched.image && formik.errors.image && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.image}</div>
                  </div>
                )}
              </div>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Autre Images</label>

                <input
                  ref={fileInputRef}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    const { files } = e.target
                    if (files) {
                      setFiles(Array.from(files))
                    }
                  }}
                  type="file"
                  name="productImages"
                  accept=".png, .jpg, .jpeg, .webp"
                  className='form-control form-control-lg form-control-solid'
                  multiple
                />
              </div>

            </div>

            <div className="row mb-6">

              <div className='col-lg-3 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>
                  Disponibilite
                </label>
                <div className='form-check form-check-custom form-check-solid form-check-info'>
                  <input
                    type='radio'
                    name='disponibiliteState'
                    id='enstock'
                    className='form-check-input form-check-disponibilite'
                    checked={disponibiliteState === 1}
                    onChange={() => setDisponibiliteState(1)}
                    onBlur={formik.handleBlur}
                    value={1}
                  />
                  <label htmlFor='enstock' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                    En Stock
                  </label>

                  <input
                    type='radio'
                    name='disponibiliteState'
                    id='rupture'
                    className='form-check-input form-check-deactive form-check-disponibilite'
                    checked={disponibiliteState === 0}
                    onChange={() => setDisponibiliteState(0)}
                    onBlur={formik.handleBlur}
                    value={0}
                  />
                  <label htmlFor='rupture' className='fs-5 ms-2 col-form-label fw-bold'>
                    Rupture
                  </label>

                </div>
              </div>

              <div className='col-lg-3 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>
                  Best Seller
                </label>
                <div className='form-check form-check-custom form-check-solid form-check-info'>
                  <input
                    type='radio'
                    name='bestsellerState'
                    id='enablebestseller'
                    className='form-check-input form-check-disponibilite'
                    checked={bestsellerState === 1}
                    onChange={() => setBestsellerState(1)}
                    onBlur={formik.handleBlur}
                    value={1}
                  />
                  <label htmlFor='enablebestseller' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                    Active
                  </label>

                  <input
                    type='radio'
                    name='bestsellerState'
                    id='disablebestseller'
                    className='form-check-input form-check-deactive form-check-disponibilite'
                    checked={bestsellerState === 0}
                    onChange={() => setBestsellerState(0)}
                    onBlur={formik.handleBlur}
                    value={0}
                  />
                  <label htmlFor='disablebestseller' className='fs-5 ms-2 col-form-label fw-bold'>
                    Disactive
                  </label>

                </div>
              </div>

              <div className='col-lg-3 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>
                  Nouveauté
                </label>
                <div className='form-check form-check-custom form-check-solid form-check-info'>
                  <input
                    type='radio'
                    name='latestState'
                    id='enablelatest'
                    className='form-check-input form-check-disponibilite'
                    checked={latestState === 1}
                    onChange={() => setLatestState(1)}
                    onBlur={formik.handleBlur}
                    value={1}
                  />
                  <label htmlFor='enablelatest' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                    Active
                  </label>

                  <input
                    type='radio'
                    name='latestState'
                    id='disablelatest'
                    className='form-check-input form-check-deactive form-check-disponibilite'
                    checked={latestState === 0}
                    onChange={() => setLatestState(0)}
                    onBlur={formik.handleBlur}
                    value={0}
                  />
                  <label htmlFor='disablelatest' className='fs-5 ms-2 col-form-label fw-bold'>
                    Disactive
                  </label>

                </div>
              </div>
            </div>

            <div className="row mb-6">
              <div className="col-lg-12 col-md-12 fv-row">
                <FormLabel value='Description' isRequired={false} />
                <ReactEditor
                  config={editorConfig}
                  value={description}
                  onChange={(desc: any) => setDescription(desc)}
                />
              </div>
            </div>

            <div className="row mb-6">
              <div className="col-lg-12 col-md-12 fv-row">
                <FormLabel value={`Conseils d'Utilisation`} isRequired={false} />
                <ReactEditor
                  config={editorConfig}
                  value={howToUse}
                  onChange={(how: any) => setHowToUse(how)}
                />
              </div>
            </div>
            <div className="row mb-6">
              <div className="col-lg-12 col-md-12 fv-row">
                <FormLabel value={`Ingrédients`} isRequired={false} />
                <ReactEditor
                  config={editorConfig}
                  value={ingredients}
                  onChange={(ingr: any) => setIngredients(ingr)}
                />
              </div>
            </div>

          </div>

          <div className='card-footer d-flex justify-content-between py-6 px-9'>
            <div className="row w-100">
              <div className="col-8 text-start">
                {
                  isProcessing ?
                    <>
                      <h5 className='text-info '>Images processing... {Math.floor(imageProcessingProgress)} %</h5>
                      <div className="processing">
                        <div className="process i-process" style={{ width: `${imageProcessingProgress}%` }}></div>
                      </div>
                    </>
                    :
                    ''
                }

                {/* {
                  isPost && axiosProgress.percentage > 0 ?
                    <>
                      <h5 className='text-success '>Request processing... {axiosProgress.percentage} %</h5>
                      <div className="processing">
                        <div className="process r-process" style={{ width: `${axiosProgress.percentage}%` }}></div>
                      </div>
                    </>
                    :
                    ''
                } */}

              </div>
              <div className="col-4 text-end">
                <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddProduct